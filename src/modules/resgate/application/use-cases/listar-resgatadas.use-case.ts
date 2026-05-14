import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class ListarResgatadasUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number) {
    const resgates = await this.prisma.resgates.findMany({
      where: { usuario_id: userId },
      include: { recompensas_disponiveis: true },
      orderBy: { data_resgate: 'desc' },
    });

    return resgates.map(r => ({
      id: r.id,
      titulo: r.recompensas_disponiveis.titulo,
      descricao: r.recompensas_disponiveis.descricao || '',
      pontos_gastos: r.recompensas_disponiveis.pontos,
      data_resgate: r.data_resgate,
      data_validade: r.data_validade,
      codigo_offline: r.codigo_offline,
      utilizado: r.utilizado,
    }));
  }
}
