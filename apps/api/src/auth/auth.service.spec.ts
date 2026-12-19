import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import { Types } from 'mongoose';
import type { EnvConfig } from '../config/env.validation';
import type { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockConfigService = {
    get: jest.fn((key: keyof EnvConfig) => {
      const values: Record<string, string | number> = {
        NODE_ENV: 'test',
        JWT_ACCESS_SECRET: 'test-access-secret-value-12345',
        JWT_REFRESH_SECRET: 'test-refresh-secret-value-12345',
        ACCESS_TOKEN_TTL: '15m',
        REFRESH_TOKEN_TTL: '7d',
      };
      return values[key];
    }),
  } as unknown as ConfigService<EnvConfig, true>;

  const mockJwtService = {
    signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
    verifyAsync: jest.fn(),
  } as unknown as JwtService;

  function createMockResponse() {
    return {
      cookie: jest.fn(),
      clearCookie: jest.fn(),
    } as unknown as Response;
  }

  it('registers a user, hashes password with scrypt, and sets session cookies', async () => {
    const userId = new Types.ObjectId();
    const createdUser = {
      _id: userId,
      name: 'Alex Morgan',
      email: 'alex@example.com',
      passwordHash: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockUsersService = {
      findByEmail: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(createdUser),
      updateRefreshTokenHash: jest.fn().mockResolvedValue(undefined),
      toPublicUser: jest.fn().mockReturnValue({
        id: userId.toString(),
        name: 'Alex Morgan',
        email: 'alex@example.com',
        createdAt: createdUser.createdAt,
        updatedAt: createdUser.updatedAt,
      }),
    } as unknown as UsersService;

    const service = new AuthService(
      mockUsersService,
      mockJwtService,
      mockConfigService,
    );
    const res = createMockResponse();

    const result = await service.register(
      {
        name: 'Alex Morgan',
        email: 'Alex@Example.com',
        password: 'Password123!',
      },
      res,
    );

    expect(result.user.email).toBe('alex@example.com');
    const createCall = (mockUsersService.create as jest.Mock).mock.calls[0][0];
    expect(createCall.passwordHash).toMatch(/^\$scrypt\$N=16384,r=8,p=1\$/);
    expect(res.cookie).toHaveBeenCalledTimes(2);
  });

  it('throws ConflictException when registering an existing email', async () => {
    const mockUsersService = {
      findByEmail: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
    } as unknown as UsersService;

    const service = new AuthService(
      mockUsersService,
      mockJwtService,
      mockConfigService,
    );

    await expect(
      service.register(
        { name: 'Alex', email: 'alex@example.com', password: 'Password123!' },
        createMockResponse(),
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects login when user is missing or password is wrong', async () => {
    const mockUsersService = {
      findByEmail: jest.fn().mockResolvedValue(null),
    } as unknown as UsersService;

    const service = new AuthService(
      mockUsersService,
      mockJwtService,
      mockConfigService,
    );

    await expect(
      service.login(
        { email: 'missing@example.com', password: 'Password123!' },
        createMockResponse(),
      ),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('verifies scrypt password hashes on login and rejects mismatched passwords', async () => {
    const userId = new Types.ObjectId();
    let storedHash = '';
    const mockUsersService = {
      findByEmail: jest.fn(async () =>
        storedHash
          ? {
              _id: userId,
              name: 'Alex Morgan',
              email: 'alex@example.com',
              passwordHash: storedHash,
              createdAt: new Date(),
              updatedAt: new Date(),
            }
          : null,
      ),
      create: jest.fn(async (data: { passwordHash: string }) => {
        storedHash = data.passwordHash;
        return {
          _id: userId,
          name: 'Alex Morgan',
          email: 'alex@example.com',
          passwordHash: storedHash,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }),
      updateRefreshTokenHash: jest.fn().mockResolvedValue(undefined),
      toPublicUser: jest.fn().mockReturnValue({
        id: userId.toString(),
        name: 'Alex Morgan',
        email: 'alex@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    } as unknown as UsersService;

    const service = new AuthService(
      mockUsersService,
      mockJwtService,
      mockConfigService,
    );

    await service.register(
      {
        name: 'Alex Morgan',
        email: 'alex@example.com',
        password: 'Password123!',
      },
      createMockResponse(),
    );

    const loginRes = createMockResponse();
    const loginResult = await service.login(
      { email: 'alex@example.com', password: 'Password123!' },
      loginRes,
    );
    expect(loginResult.user.email).toBe('alex@example.com');

    await expect(
      service.login(
        { email: 'alex@example.com', password: 'WrongPassword123!' },
        createMockResponse(),
      ),
    ).rejects.toThrow(UnauthorizedException);
  });
});
