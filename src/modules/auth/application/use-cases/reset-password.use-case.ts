import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { BadRequestError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { ResetToken } from '../../domain/value-objects/reset-token.vo';

export interface ResetPasswordInput {
  token: string;
  password: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute({ token, password }: ResetPasswordInput): Promise<{ message: string }> {
    const hashedToken = ResetToken.hashRaw(token);

    const user = await this.prisma.user.findFirst({
      where: {
        tokenSenha: hashedToken,
        dataSenha: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestError('Token inválido ou expirado.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        senha: hashedPassword,
        tokenSenha: null,
        dataSenha: null,
      },
    });

    return { message: 'Senha redefinida com sucesso!' };
  }
}
