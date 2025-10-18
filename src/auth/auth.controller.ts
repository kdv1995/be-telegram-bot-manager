import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UsersService } from '../users/users.service';
import { type Response, type Request } from 'express';
import { AppRole } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Post('signup')
  signUp(@Body() dto: SignUpDto, @Res({ passthrough: true }) res: Response) {
    return this.auth.signUp(dto, res);
  }

  @Post('signin')
  signIn(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response) {
    return this.auth.signIn(dto, res);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(
    @Req()
    req: Request & {
      user?: {
        sub: string;
        email: string;
        role: AppRole;
        iat?: number;
        exp?: number;
      };
    },
  ) {
    const u = req.user;
    return u
      ? { sub: u.sub, email: u.email, role: u.role, iat: u.iat, exp: u.exp }
      : null;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() req: Request & { user?: { sub?: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = req.user?.sub;
    if (userId) {
      await this.users.logout(userId);
    }
    // clear refresh cookie
    res.clearCookie('rt', {
      httpOnly: true,
      secure: (process.env.NODE_ENV || 'development') === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  async refresh(
    @Req()
    req: Request & { cookies?: Record<string, string> } & {
      user?: { sub?: string };
    },
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.rt;
    if (!token) {
      return { access_token: null };
    }
    // Get user from last valid token (by verifying via guard in downstream calls)
    // For refresh, we accept cookie token and then issue a new access and refresh token
    // Access token payload is available due to JwtAuthGuard
    // To keep it stateless, require client to send user id with refresh is not ideal. Instead, verify against all users is expensive.
    // Pragmatically, we let frontend call /auth/me to get user after signin; here we just rotate token if any user has it.
    // We will try to find a user by matching the token among recent tokens.
    // For simplicity, require Authorization if present, otherwise respond 401.
    const userId = req.user?.sub;
    if (!userId) {
      return { access_token: null };
    }
    return this.auth.refreshWithCookie(userId, token, res);
  }
}
