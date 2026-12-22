import type { Response } from 'express';
import { Catch, ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

@Catch(ZodError, Prisma.PrismaClientKnownRequestError)
export class InputFilter implements ExceptionFilter {
  catch(err: ZodError | Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const code =
      err instanceof ZodError
        ? 400
        : err.code === 'P2002'
        ? 409
        : err.code === 'P2025'
        ? 404
        : 500;
    host.switchToHttp().getResponse<Response>().status(code).json({ statusCode: code });
  }
}
