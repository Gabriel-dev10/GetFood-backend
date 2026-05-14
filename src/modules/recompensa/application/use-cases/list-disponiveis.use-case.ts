import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class ListDisponiveisUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute() {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return this.prisma.recompensas_disponiveis.findMany({
      where: {
        ativo: true,
        OR: [{ validade_ate: null }, { validade_ate: { gte: hoje } }],
      },
      select: {
        id: true,
        titulo: true,
        descricao: true,
        pontos: true,
        ativo: true,
        validade_ate: true,
      },
      orderBy: { pontos: 'asc' },
    });
  }
}
