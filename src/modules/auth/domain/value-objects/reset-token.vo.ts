import { createHash, randomBytes } from 'node:crypto';

export class ResetToken {
  private constructor(
    public readonly raw: string,
    public readonly hashed: string,
    public readonly expiresAt: Date,
  ) {}

  static generate(expiresInMs = 10 * 60 * 1000): ResetToken {
    const raw = randomBytes(32).toString('hex');
    const hashed = createHash('sha256').update(raw).digest('hex');
    const expiresAt = new Date(Date.now() + expiresInMs);
    return new ResetToken(raw, hashed, expiresAt);
  }

  static hashRaw(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }
}
