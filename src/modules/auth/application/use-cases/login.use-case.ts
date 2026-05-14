import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UnauthorizedError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

export interface LoginInput {
  email: string;
  senha: string;
}

export interface LoginOutput {
  token: string;
  user: { id: number; name: string | null; email: string; image: string | null };
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async execute({ email, senha }: LoginInput): Promise<LoginOutput> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user?.senha) {
      // dummy compare to avoid timing attack
      await bcrypt.compare(senha, '$2a$10$dummyHashDummyHashDummyHashDummyHashDummyHash');
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const matches = await bcrypt.compare(senha, user.senha);
    if (!matches) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const token = this.jwt.sign({ sub: user.id, email: user.email });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { dataUltimoAcesso: new Date() },
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      },
    };
  }
}
