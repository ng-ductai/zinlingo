import { Injectable } from '@nestjs/common';
import { Repository } from '../infrastructure/repository';
@Injectable()
export class HealthService {
  constructor(private db: Repository) {}
  async check() {
    await this.db.$queryRaw`SELECT 1`;
    return { ok: true };
  }
}
