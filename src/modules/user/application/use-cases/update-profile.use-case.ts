import { Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

export interface UpdateProfileInput {
  userId: number;
  name: string;
  email: string;
}

@Injectable()
export class UpdateProfileUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute({ userId, name, email }: UpdateProfileInput) {
    const existing = await this.prisma.user.findFirst({
      where: { email, id: { not: userId } },
    });

    if (existing) {
      throw new ConflictError('Este email já está em uso');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { name, email },
    });

    return {
      message: 'Usuário atualizado com sucesso',
      user: { id: updated.id, name: updated.name, email: updated.email },
    };
  }
}
