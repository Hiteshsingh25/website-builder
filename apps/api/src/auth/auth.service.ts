import * as crypto from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { CookieOptions, Response } from 'express';
import type { EnvConfig } from '../config/env.validation';
import { PublicUser, UsersService } from '../users/users.service';
import type { UserDocument } from '../users/schemas/user.schema';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
  jti: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  async register(
    dto: RegisterDto,
    res: Response,
  ): Promise<{ user: PublicUser }> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const existing = await this.usersService.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await this.hashSecret(dto.password);
    const user = await this.usersService.create({
      name: dto.name,
      email: normalizedEmail,
      passwordHash,
    });

    await this.issueSessionCookies(user, res);
    return { user: this.usersService.toPublicUser(user) };
  }

  async login(dto: LoginDto, res: Response): Promise<{ user: PublicUser }> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await this.verifySecret(user.passwordHash, dto.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.issueSessionCookies(user, res);
    return { user: this.usersService.toPublicUser(user) };
  }

  async refresh(
    refreshToken: string | undefined,
    res: Response,
  ): Promise<{ user: PublicUser }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        {
          secret: this.configService.get('JWT_REFRESH_SECRET', { infer: true }),
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.type !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Session has been revoked');
    }

    const matches = await this.verifySecret(user.refreshTokenHash, refreshToken);
    if (!matches) {
      await this.usersService.updateRefreshTokenHash(user._id.toString(), null);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    await this.issueSessionCookies(user, res);
    return { user: this.usersService.toPublicUser(user) };
  }

  async logout(userId: string | undefined, res: Response): Promise<void> {
    if (userId) {
      await this.usersService.updateRefreshTokenHash(userId, null);
    }
    this.clearSessionCookies(res);
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{
    message: string;
    devResetToken?: string;
  }> {
    const user = await this.usersService.findByEmail(dto.email);
    const genericMessage =
      'If an account exists for that email, password reset instructions have been issued.';

    if (!user) {
      return { message: genericMessage };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.usersService.setResetPasswordToken(
      user._id.toString(),
      tokenHash,
      expiresAt,
    );

    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    return {
      message: genericMessage,
      ...(nodeEnv !== 'production' ? { devResetToken: rawToken } : {}),
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(dto.token).digest('hex');
    const user = await this.usersService.findByResetTokenHash(tokenHash);
    if (!user) {
      throw new BadRequestException('Reset token is invalid or has expired');
    }

    const passwordHash = await this.hashSecret(dto.newPassword);
    await this.usersService.updatePasswordAndClearTokens(
      user._id.toString(),
      passwordHash,
    );

    return { message: 'Password has been reset successfully' };
  }

  async getMe(userId: string): Promise<{ user: PublicUser }> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return { user: this.usersService.toPublicUser(user) };
  }

  private async issueSessionCookies(
    user: UserDocument,
    res: Response,
  ): Promise<void> {
    const userId = user._id.toString();
    const accessSecret = this.configService.get('JWT_ACCESS_SECRET', {
      infer: true,
    });
    const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', {
      infer: true,
    });
    const accessTtl = this.configService.get('ACCESS_TOKEN_TTL', {
      infer: true,
    });
    const refreshTtl = this.configService.get('REFRESH_TOKEN_TTL', {
      infer: true,
    });

    const accessToken = await this.jwtService.signAsync(
      {
        sub: userId,
        email: user.email,
        name: user.name,
        type: 'access',
      },
      {
        secret: accessSecret,
        expiresIn: accessTtl as `${number}${'s' | 'm' | 'h' | 'd'}`,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        type: 'refresh',
        jti: crypto.randomUUID(),
      },
      {
        secret: refreshSecret,
        expiresIn: refreshTtl as `${number}${'s' | 'm' | 'h' | 'd'}`,
      },
    );

    const refreshTokenHash = await this.hashSecret(refreshToken);
    await this.usersService.updateRefreshTokenHash(userId, refreshTokenHash);

    const baseCookieOptions = this.getBaseCookieOptions();
    res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
      ...baseCookieOptions,
      maxAge: this.parseDurationMs(accessTtl, 15 * 60 * 1000),
    });
    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      ...baseCookieOptions,
      maxAge: this.parseDurationMs(refreshTtl, 7 * 24 * 60 * 60 * 1000),
    });
  }

  private clearSessionCookies(res: Response): void {
    const baseCookieOptions = this.getBaseCookieOptions();
    res.clearCookie(ACCESS_TOKEN_COOKIE, baseCookieOptions);
    res.clearCookie(REFRESH_TOKEN_COOKIE, baseCookieOptions);
  }

  private getBaseCookieOptions(): CookieOptions {
    const isProduction =
      this.configService.get('NODE_ENV', { infer: true }) === 'production';
    return {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
    };
  }

  private parseDurationMs(value: string, fallbackMs: number): number {
    const match = /^(\d+)([smhd])$/.exec(value.trim());
    if (!match) {
      return fallbackMs;
    }
    const amount = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return amount * (multipliers[unit ?? 'm'] ?? 60 * 1000);
  }

  private async hashSecret(raw: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString('base64');
    const N = 16384;
    const r = 8;
    const p = 1;
    const keyLen = 64;
    const derivedKey = await this.deriveScryptKey(raw, salt, keyLen, {
      N,
      r,
      p,
    });
    return `$scrypt$N=${N},r=${r},p=${p}$${salt}$${derivedKey.toString('base64')}`;
  }

  private async verifySecret(hashed: string, raw: string): Promise<boolean> {
    try {
      const parts = hashed.split('$');
      const [prefix, algo, paramPart, salt, expectedB64] = parts;
      if (
        parts.length !== 5 ||
        prefix !== '' ||
        algo !== 'scrypt' ||
        !paramPart ||
        !salt ||
        !expectedB64
      ) {
        return false;
      }
      const paramEntries = new Map(
        paramPart.split(',').map((kv) => {
          const [k, v] = kv.split('=');
          return [k ?? '', Number(v)] as const;
        }),
      );
      const N = paramEntries.get('N');
      const r = paramEntries.get('r');
      const p = paramEntries.get('p');
      const expected = Buffer.from(expectedB64, 'base64');
      if (!N || !r || !p || expected.length === 0) {
        return false;
      }
      const derivedKey = await this.deriveScryptKey(
        raw,
        salt,
        expected.length,
        { N, r, p },
      );
      if (derivedKey.length !== expected.length) {
        return false;
      }
      return crypto.timingSafeEqual(derivedKey, expected);
    } catch {
      return false;
    }
  }

  private deriveScryptKey(
    raw: string,
    salt: string,
    keyLen: number,
    options: crypto.ScryptOptions,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      crypto.scrypt(raw, salt, keyLen, options, (err, derivedKey) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(derivedKey);
      });
    });
  }
}
