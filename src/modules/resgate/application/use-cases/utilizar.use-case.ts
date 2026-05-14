import { Injectable } from '@nestjs/common';
import { BadRequestError, NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class UtilizarUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number, resgateId: number) {
    const resgate = await this.prisma.resgates.findUnique({ where: { id: resgateId } });
    if (!resgate || resgate.usuario_id !== userId) {
      throw new NotFoundError('Resgate não encontrado ou não autorizado');
    }
    if (resgate.utilizado) {
      throw new BadRequestError('Esta recompensa já foi utilizada');
    }

    await this.prisma.resgates.update({
      where: { id: resgateId },
      data: { utilizado: true },
    });

    return { success: true, message: 'Recompensa marcada como utilizada' };
  }
}
