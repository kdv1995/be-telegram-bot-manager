import {
  Injectable,
  Logger,
  OnModuleDestroy,
  INestApplication,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf, Context } from 'telegraf';
import { TelegramUserService } from '../users/telegram-user.service';
import { TelegramSessionService } from '../sessions/telegram-session.service';

@Injectable()
export class BotService implements OnModuleDestroy {
  private readonly logger = new Logger(BotService.name);
  private bot?: Telegraf<Context>;
  private mode: 'webhook' | 'polling' = 'polling';

  constructor(
    private configService: ConfigService,
    private readonly telegramUserService: TelegramUserService,
    private readonly telegramSessionService: TelegramSessionService,
  ) {
    const token =
      this.configService.get('TELEGRAM_BOT_TOKEN') || process.env.BOT_TOKEN;
    if (!token) {
      this.logger.warn(
        'TELEGRAM_BOT_TOKEN (or BOT_TOKEN) not set. Bot is disabled.',
      );
      return;
    }

    this.bot = new Telegraf(token as string);

    // Upsert user for every incoming update
    this.bot.use((ctx, next) => {
      void this.telegramUserService
        .upsertFromContext(ctx)
        .then((user) =>
          this.telegramSessionService.upsertFromContext(
            ctx,
            user ? (user.id as unknown as bigint) : undefined,
          ),
        )
        .catch((err) => {
          this.logger.debug(`Session upsert failed: ${String(err)}`);
        });
      return next();
    });

    // Basic commands/handlers
    this.bot.start(async (ctx) => {
      await ctx.reply('Hello! I am your Telegram bot.');
    });

    this.bot.hears(/ping/i, async (ctx) => {
      await ctx.reply('pong');
    });

    this.bot.command('help', async (ctx) => {
      const lines = this.getCommands()
        .map((c) => `/${c.command} - ${c.description}`)
        .join('\n');
      await ctx.reply(`Available commands:\n${lines}`);
    });

    this.bot.command('lang', async (ctx) => {
      const text = (ctx.message && 'text' in ctx.message ? ctx.message.text : '') || '';
      const [, codeRaw] = text.split(/\s+/, 2);
      const code = (codeRaw || '').trim();
      const fromId = ctx.from?.id;
      const chatId = ctx.chat?.id;
      if (!fromId || !chatId) {
        await ctx.reply('Could not detect user/chat.');
        return;
      }
      if (!code) {
        await ctx.reply('Usage: /lang <code>, e.g., /lang en');
        return;
      }
      await this.telegramSessionService.setLanguage(
        BigInt(fromId),
        BigInt(chatId),
        code,
      );
      await ctx.reply(`Language set to: ${code}`);
    });
  }

  async init(app: INestApplication) {
    if (!this.bot) {
      return; // token not provided; nothing to init
    }

    const env = (
      process.env.NODE_ENV ||
      process.env.APP_ENV ||
      'development'
    ).toLowerCase();
    const isProduction = env === 'production';

    // Ensure commands are visible in clients when typing '/'
    await this.bot.telegram.setMyCommands(this.getCommands());

    if (isProduction) {
      this.mode = 'webhook';

      // Define webhook path and URL
      const pathFromEnv =
        process.env.WEBHOOK_PATH ||
        process.env.TELEGRAM_WEBHOOK_PATH ||
        '/telegram/webhook';
      const webhookPath = pathFromEnv.startsWith('/')
        ? pathFromEnv
        : `/${pathFromEnv}`;

      const baseUrl = (
        process.env.WEBHOOK_URL ||
        process.env.HOST_URL ||
        ''
      ).replace(/\/$/, '');
      if (!baseUrl) {
        this.logger.error(
          'WEBHOOK_URL or HOST_URL is required in production for Telegram webhook.',
        );
        return;
      }

      const server = app
        .getHttpAdapter()
        .getInstance() as import('express').Application;
      // Register express handler to receive updates using Telegraf webhook callback
      const handler = this.bot.webhookCallback(webhookPath);
      server.post(webhookPath, handler);

      const webhookUrl = `${baseUrl}${webhookPath}`;
      await this.bot.telegram.setWebhook(webhookUrl);
      this.logger.log(`Telegram webhook registered: ${webhookUrl}`);
    } else {
      this.mode = 'polling';
      await this.bot.launch();
      this.logger.log('Telegram bot launched in long polling mode.');
    }

    // Graceful stop
    process.once('SIGINT', () => {
      void this.stop('SIGINT');
    });
    process.once('SIGTERM', () => {
      void this.stop('SIGTERM');
    });
  }

  private async stop(signal: string) {
    if (!this.bot) return;
    if (this.mode === 'polling') {
      this.bot.stop(signal);
    } else {
      try {
        await this.bot.telegram.deleteWebhook();
      } catch {
        // ignore
      }
    }
  }

  async onModuleDestroy() {
    await this.stop('ModuleDestroy');
  }

  private getCommands(): { command: string; description: string }[] {
    return [
      { command: 'start', description: 'Start the bot' },
      { command: 'help', description: 'Show available commands' },
      { command: 'ping', description: 'Check bot responsiveness' },
      { command: 'lang', description: 'Set language, e.g. /lang en' },
    ];
  }
}
