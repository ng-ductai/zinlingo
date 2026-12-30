import {
  Controller,
  Get,
  Post,
  Injectable,
  UseGuards,
  Body,
  Req,
  Res,
  ForbiddenException,
  ConflictException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { timingSafeEqual, randomBytes } from 'node:crypto';
import type { Response } from 'express';
import { Repository } from '../../infrastructure/repository';
import { AuthService, derive, options, type Actor } from './auth';
import {
  emailSchema,
  digest,
  random,
  deliver,
  googleUrl,
  googleUser,
  googleEnabled,
  mailEnabled,
} from './providers';
import { credentials } from '../../../../../packages/validation';
import type {
  IdentityAction,
  IdentityStatus,
} from '../../../../../packages/contracts/identity';

const token = z.string().regex(/^[\w-]{43}$/);
const ok = { ok: true };
const password = credentials.shape.password;
@Injectable()
export class IdentityService {
  constructor(
    private db: Repository,
    private auth: AuthService
  ) {}
  async revoke(actor: Actor['user']) {
    const { count } = await this.db.session.deleteMany({
      where: { userId: actor.id, id: { not: actor.sid } },
    });
    return { count };
  }
  async status(id: string): Promise<IdentityStatus> {
    const user = await this.db.user.findUniqueOrThrow({
      where: { id },
      select: { verifiedEmail: true, googleSubject: true },
    });
    return {
      sessions: await this.db.session.count({
        where: { userId: id, expires: { gt: new Date() } },
      }),
      verifiedEmail: user.verifiedEmail,
      googleLinked: !!user.googleSubject,
      googleEnabled,
      mailEnabled,
    };
  }
  async send(userId: string, email: string, purpose: IdentityAction) {
    const value = random();
    const data = { email, digest: digest(value), expires: new Date(Date.now() + 900000) };
    await this.db.identityChallenge.upsert({
      where: { userId_purpose: { userId, purpose } },
      create: { userId, purpose, ...data },
      update: data,
    });
    await deliver(email, purpose, value);
  }
  async verify(actor: Actor['user'], body: unknown) {
    const data = z.object({ email: emailSchema, password }).strict().parse(body);
    const u = await this.db.user.findUniqueOrThrow({ where: { id: actor.id } });
    const [salt, hash] = u.password.split(':');
    if (
      u.verifiedEmail ||
      !timingSafeEqual(await derive(data.password, salt), Buffer.from(hash, 'hex'))
    )
      throw new ForbiddenException();
    if (!mailEnabled) throw new ServiceUnavailableException();
    await this.send(u.id, data.email, 'verify');
    return ok;
  }
  async request(body: unknown) {
    const { email } = z.object({ email: emailSchema }).strict().parse(body);
    if (!mailEnabled) throw new ServiceUnavailableException();
    const user = await this.db.user.findUnique({
      where: { verifiedEmail: email },
      select: { id: true },
    });
    if (user)
      void this.send(user.id, email, 'reset').catch(() =>
        Logger.warn('Recovery delivery failed', 'Identity')
      );
    return ok;
  }
  async consume(body: unknown) {
    const input = z
      .discriminatedUnion('purpose', [
        z.object({ purpose: z.literal('verify'), token }).strict(),
        z.object({ purpose: z.literal('reset'), token, password }).strict(),
      ])
      .parse(body);
    const where = {
      digest: digest(input.token),
      purpose: input.purpose,
      expires: { gt: new Date() },
    };
    const challenge = await this.db.identityChallenge.findFirst({ where });
    if (!challenge) throw new ForbiddenException();
    const salt = randomBytes(16).toString('hex');
    const next =
      input.purpose === 'reset'
        ? salt + ':' + (await derive(input.password, salt)).toString('hex')
        : null;
    const { userId: id, email } = challenge;
    await this.db.$transaction(async (tx) => {
      const changed = await tx.user.updateMany({
        where: { id, verifiedEmail: next ? email : null },
        data: next ? { password: next } : { verifiedEmail: email },
      });
      if (
        !changed.count ||
        !(
          await tx.identityChallenge.deleteMany({
            where: { ...where, expires: { gt: new Date() } },
          })
        ).count
      )
        throw new ForbiddenException();
      if (next) await tx.session.deleteMany({ where: { userId: id } });
    });
    return ok;
  }
  async google(body: unknown, req: Actor, res: Response, link: boolean) {
    const { code, state } = z
      .object({ code: z.string().min(1).max(4096), state: token })
      .parse(body);
    const verifier = req.headers.cookie?.match(
      /(?:^|; *)zin_oauth=([\w-]{43})(?:;|$)/
    )?.[1];
    res.clearCookie('zin_oauth', options);
    if (!verifier || digest('state:' + verifier) !== state)
      throw new ForbiddenException();
    const info = await googleUser(code, verifier);
    if (link) {
      const result = await this.db.user.updateMany({
        where: { id: req.user.id, verifiedEmail: info.email, googleSubject: null },
        data: { googleSubject: info.sub },
      });
      if (!result.count) throw new ConflictException();
      return ok;
    }
    const account = await this.db.user.findUnique({ where: { googleSubject: info.sub } });
    if (!account || account.verifiedEmail !== info.email) throw new ForbiddenException();
    return this.auth.issue(account, res);
  }
}
@Throttle({ default: { limit: 5, ttl: 60000 } })
@Controller('api/v1/identity')
export class IdentityController {
  constructor(private svc: IdentityService) {}
  @Get('status') @UseGuards(AuthGuard('jwt')) status(@Req() r: Actor) {
    return this.svc.status(r.user.id);
  }
  @Post('revoke-others') @UseGuards(AuthGuard('jwt')) revoke(@Req() r: Actor) {
    return this.svc.revoke(r.user);
  }
  @Get('providers') providers() {
    return { googleEnabled, mailEnabled };
  }
  @Post('verify') @UseGuards(AuthGuard('jwt')) verify(
    @Req() r: Actor,
    @Body() data: unknown
  ) {
    return this.svc.verify(r.user, data);
  }
  @Post('recovery') request(@Body() data: unknown) {
    return this.svc.request(data);
  }
  @Post('confirm') confirm(@Body() data: unknown) {
    return this.svc.consume(data);
  }
  @Post('google/start') start(@Res({ passthrough: true }) res: Response) {
    const verifier = random();
    const url = googleUrl(verifier);
    res.cookie('zin_oauth', verifier, { ...options, maxAge: 600000 });
    return { url };
  }
  @Post('google/link') @UseGuards(AuthGuard('jwt')) link(
    @Req() req: Actor,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.svc.google(body, req, res, true);
  }
  @Post('google/login') login(
    @Req() req: Actor,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.svc.google(body, req, res, false);
  }
}
