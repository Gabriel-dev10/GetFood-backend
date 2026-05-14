import { createHmac, randomBytes } from 'node:crypto';

export class CodigoOffline {
  private constructor(public readonly value: string) {}

  static generate(recompensaId: number, secret: string): CodigoOffline {
    const idStr = recompensaId.toString().padStart(3, '0');
    const nonce = randomBytes(2).toString('hex').toUpperCase();
    const payload = `${idStr}${nonce}`;
    const signature = createHmac('sha256', secret).update(payload).digest('hex').toUpperCase().substring(0, 4);
    return new CodigoOffline(`${idStr}-${nonce}-${signature}`);
  }
}
