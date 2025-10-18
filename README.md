<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod

## Telegram Bot

This project includes a Telegram bot powered by the `telegraf` library. It supports:

- Development: long polling (default when `NODE_ENV` is not `production`).
- Production: webhook mode (when `NODE_ENV=production`).

### Environment Variables

Copy `.env.example` to `.env` and adjust values:

- `TELEGRAM_BOT_TOKEN`: Bot token from BotFather (required to enable the bot).
- `NODE_ENV`: `development` or `production`.
- `PORT`: Nest application port (default `3000`).
- `HOST_URL` or `WEBHOOK_URL` (prod only): Public base URL for your app, e.g. `https://your-domain.com`.
- `WEBHOOK_PATH`: Path for the webhook endpoint (default `/telegram/webhook`).

In production, Telegram will send updates to `HOST_URL + WEBHOOK_PATH`. Ensure this URL is publicly reachable (via HTTPS) and forwarded to this service.

## Prisma (Postgres)

- Schema: `prisma/schema.prisma`
- Env: set `DATABASE_URL` in `.env` (see `.env.example`).
- Install deps: `npm i` (installs `@prisma/client` and `prisma`).
- Generate client: `npm run prisma:generate`
- Create migrations: `npm run prisma:migrate`
- Inspect data: `npm run prisma:studio`

PrismaService is provided globally via `PrismaModule`, so you can inject it anywhere:

```ts
import { PrismaService } from 'src/prisma/prisma.service';

constructor(private readonly prisma: PrismaService) {}

// Example usage
await this.prisma.$queryRaw`SELECT 1`;
```

## Auth + RBAC (Frontend-ready)

- Endpoints
  - `POST /auth/signup` { email, password, name? } → `{ user, access_token }`
  - `POST /auth/signin` { email, password } → `{ user, access_token }`
  - `POST /auth/logout` (Bearer) → `{ success: true }` (server records logout time; older tokens are rejected)
  - `GET /auth/me` (Bearer token) → current token payload
  - `POST /auth/refresh` (Bearer + HttpOnly cookie `rt`) → `{ access_token }` and rotates refresh cookie
- JWT
  - Env: `JWT_SECRET`, `JWT_EXPIRES_IN` (default 7d)
  - Refresh tokens: HttpOnly cookie `rt`, server-stored hashed, rotated on each refresh; env `JWT_REFRESH_EXPIRES_IN` (default 30d)
- User model (Prisma): email unique, passwordHash (bcryptjs), role `AppRole` (USER, MANAGER, ADMIN)
- RBAC
  - Decorator: `Roles(...roles)` in `src/auth/roles.decorator.ts`
  - Guard: `JwtAuthGuard` in `src/auth/jwt-auth.guard.ts` checks JWT and role
- Usage example on a controller method

```ts
@UseGuards(JwtAuthGuard)
@Roles(AppRole.ADMIN)
@Get('admin/only')
getAdminThing() { /* ... */ }
```
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
