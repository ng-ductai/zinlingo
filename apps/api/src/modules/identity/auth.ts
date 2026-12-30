import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  Controller,
  Post,
  Body,
  Res,
  Req,
  UseGuards,
  Get,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { Repository, secret } from '../../infrastructure/repository';
import { z } from 'zod';
import { credentials } from '../../../../../packages/validation';
export type Actor = Request & {
  user: { id: string; role: string; sid: string };
};
export const derive = (password: string, salt: string) =>
  new Promise<Buffer>((ok, fail) =>
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 }, (err, key) =>
      err ? fail(err) : ok(key)
    )
  );
export const options = {
  httpOnly: true,
  secure: process.env.SECURE_COOKIE === 'true',
  sameSite: 'lax' as const,
  path: '/',
};
@Injectable()
export class SessionStrategy extends PassportStrategy(Strategy) {
  constructor(private db: Repository) {
    super({
      jwtFromRequest: (r: Request) =>
        r.headers.cookie?.match(/(?:^|; *)lingo=([^;]+)/)?.[1] || null,
      secretOrKey: secret(),
      algorithms: ['HS256'],
    });
  }
  async validate(payload: { sub: string; sid: string }) {
    const session = await this.db.session.findUnique({
      where: { id: payload.sid },
      include: { user: { select: { role: true, locked: true } } },
    });
    if (!session || session.user.locked || session.userId !== payload.sub || session.expires <= new Date())
      throw new UnauthorizedException();
    return { id: session.userId, sid: session.id, role: session.user.role };
  }
}
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    return ctx.switchToHttp().getRequest<Actor>().user.role === 'ADMIN';
  }
}
@Injectable()
export class AuthService {
  constructor(
    private db: Repository,
    private jwt: JwtService
  ) {}
  async open(data: unknown, register: boolean, res: Response) {
    const { username, password } = (
      register
        ? credentials
        : credentials.extend({
            username: z.union([
              credentials.shape.username,
              z.string().trim().email().max(254).toLowerCase(),
            ]),
          })
    ).parse(data);
    if (register && username === 'admin') throw new ForbiddenException();
    const existing = await this.db.user.findUnique({
      where: username.includes('@') ? { verifiedEmail: username } : { username },
    });
    const salt = existing?.password.split(':')[0] || randomBytes(16).toString('hex');
    const key = await derive(password, salt);
    if (register && existing) throw new ConflictException();
    if (
      !register &&
      (!existing ||
        !timingSafeEqual(key, Buffer.from(existing.password.split(':')[1], 'hex')))
    )
      throw new UnauthorizedException();
    const account =
      existing ||
      (await this.db.user.create({
        data: { username, password: salt + ':' + key.toString('hex') },
      }));
    return this.issue(account, res);
  }
  async issue(account: { id: string; password: string }, res: Response) {
    const maxAge = 604800000;
    const session = await this.db.$transaction(async (tx) => {
      const current = await tx.user.updateMany({
        where: { id: account.id, locked: false, password: account.password },
        data: { password: account.password },
      });
      if (!current.count) throw new UnauthorizedException();
      return tx.session.create({
        data: { userId: account.id, expires: new Date(Date.now() + maxAge) },
      });
    });
    res.cookie('lingo', this.jwt.sign({ sub: account.id, sid: session.id }), {
      ...options,
      maxAge,
    });
    return this.db.profile(account.id);
  }
  async change(actor: Actor['user'], body: unknown) {
    const { current, next } = z
      .object({ current: credentials.shape.password, next: credentials.shape.password })
      .strict()
      .refine((v) => v.current !== v.next)
      .parse(body);
    const user = await this.db.user.findUniqueOrThrow({ where: { id: actor.id } });
    const [salt, digest] = user.password.split(':');
    if (!timingSafeEqual(await derive(current, salt), Buffer.from(digest, 'hex')))
      throw new ForbiddenException();
    const fresh = randomBytes(16).toString('hex');
    const password = fresh + ':' + (await derive(next, fresh)).toString('hex');
    await this.db.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: { id: user.id, password: user.password },
        data: { password },
      });
      if (!updated.count) throw new ConflictException();
      await tx.identityChallenge.deleteMany({ where: { userId: user.id } });
      await tx.session.deleteMany({ where: { userId: user.id, id: { not: actor.sid } } });
    });
    return { ok: true };
  }
  profile(id: string) {
    return this.db.profile(id);
  }
  close(id: string) {
    return this.db.session.deleteMany({ where: { id } });
  }
}
@Controller(['api/v1', 'api'])
export class AuthController {
  constructor(private auth: AuthService) {}
  @Throttle({ default: { limit: 8, ttl: 60000 } }) @Post('register') register(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.auth.open(body, true, res);
  }
  @Throttle({ default: { limit: 12, ttl: 60000 } }) @Post('login') login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.auth.open(body, false, res);
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(AuthGuard('jwt'))
  @Post('password')
  change(@Req() r: Actor, @Body() data: unknown) {
    return this.auth.change(r.user, data);
  }
  @UseGuards(AuthGuard('jwt')) @Get('me') me(@Req() r: Actor) {
    return this.auth.profile(r.user.id);
  }
  @UseGuards(AuthGuard('jwt')) @Post('logout') async logout(
    @Req() r: Actor,
    @Res({ passthrough: true }) res: Response
  ) {
    await this.auth.close(r.user.sid);
    res.clearCookie('lingo', options);
    return { ok: true };
  }
}
