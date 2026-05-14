import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { NotFoundError, UnauthorizedError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class DeleteAccountUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number, password: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.senha) {
      throw new NotFoundError('Usuário ou senha não encontrados');
    }

    const matches = await bcrypt.compare(password, user.senha);
    if (!matches) {
      throw new UnauthorizedError('Senha incorreta');
    }

    await this.prisma.user.delete({ where: { id: userId } });
    return { message: 'Conta encerrada com sucesso' };
  }
}
