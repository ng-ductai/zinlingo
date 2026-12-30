import { ServiceUnavailableException, ForbiddenException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import type { IdentityAction } from '../../../../../packages/contracts/identity';

export const emailSchema = z.string().trim().email().max(254).toLowerCase();
export const digest = (value: string) =>
  createHash('sha256').update(value).digest('base64url');
export const random = () => randomBytes(32).toString('base64url');
const base = process.env.LEARN_ORIGIN || 'http://localhost:3000';
const { RESEND_API_KEY, IDENTITY_FROM, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } =
  process.env;
export const mailEnabled = !!(RESEND_API_KEY && IDENTITY_FROM);
export const googleEnabled = !!(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
const redirect_uri = base + '/';
export async function deliver(to: string, purpose: IdentityAction, token: string) {
  if (!mailEnabled) throw new ServiceUnavailableException();
  const subject =
    purpose === 'verify'
      ? 'Xác nhận email / Verify email'
      : 'Đặt lại mật khẩu / Reset password';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + RESEND_API_KEY,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: IDENTITY_FROM,
      to: [to],
      subject: 'Zinlingo · ' + subject,
      text:
        subject +
        ' (15 phút / minutes)\n' +
        base +
        '/#' +
        purpose +
        '=' +
        token +
        '\nBỏ qua nếu bạn không yêu cầu. Ignore if not requested.',
    }),
  });
  if (!res.ok) throw new ServiceUnavailableException();
}
export function googleUrl(verifier: string) {
  if (!googleEnabled) throw new ServiceUnavailableException();
  return (
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID!,
      redirect_uri,
      response_type: 'code',
      scope: 'openid email',
      prompt: 'select_account',
      state: digest('state:' + verifier),
      code_challenge: digest(verifier),
      code_challenge_method: 'S256',
    })
  );
}
export async function googleUser(code: string, verifier: string) {
  if (!googleEnabled) throw new ServiceUnavailableException();
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code,
      code_verifier: verifier,
      client_id: GOOGLE_CLIENT_ID!,
      client_secret: GOOGLE_CLIENT_SECRET!,
      redirect_uri,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new ForbiddenException();
  const { access_token } = z
    .object({ access_token: z.string().min(1) })
    .parse(await res.json());
  const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: 'Bearer ' + access_token },
    signal: AbortSignal.timeout(8000),
  });
  if (!info.ok) throw new ForbiddenException();
  return z
    .object({
      sub: z.string().min(1),
      email: emailSchema,
      email_verified: z.literal(true),
    })
    .parse(await info.json());
}
