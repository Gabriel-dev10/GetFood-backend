import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { ConflictError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { RegisterDto } from '../dtos/register.dto';

@Injectable()
export class RegisterUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(input: RegisterDto): Promise<{ message: string }> {
    const { name, email, senha, telefone, image } = input;

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError('Usuário já existe');
    }

    const hashed = await bcrypt.hash(senha, 10);
    const token = randomBytes(6).toString('hex');

    await this.prisma.user.create({
      data: {
        name: name || 'Usuário',
        email,
        senha: hashed,
        token,
        telefone: telefone || null,
        image: image || null,
        status: 'ATIVO',
      },
    });

    return { message: 'Usuário cadastrado com sucesso' };
  }
}
