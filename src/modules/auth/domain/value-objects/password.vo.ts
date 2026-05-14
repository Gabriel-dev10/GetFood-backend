import bcrypt from 'bcryptjs';

export class Password {
  private constructor(private readonly hashed: string) {}

  static async fromPlain(plain: string, rounds = 10): Promise<Password> {
    const hashed = await bcrypt.hash(plain, rounds);
    return new Password(hashed);
  }

  static fromHash(hashed: string): Password {
    return new Password(hashed);
  }

  async matches(plain: string): Promise<boolean> {
    return bcrypt.compare(plain, this.hashed);
  }

  toString(): string {
    return this.hashed;
  }
}
