import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class ListarConquistasUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number) {
    const conquistas = await this.prisma.conquistas.findMany({
      where: { ativo: true },
      include: {
        usuarios_conquistas: {
          where: { usuario_id: userId },
          select: { desbloqueada: true, data_desbloqueio: true },
        },
      },
      orderBy: { pontos_necessarios: 'asc' },
    });

    return conquistas.map(c => {
      const status = c.usuarios_conquistas[0];
      const requisito = c.pontos_necessarios ?? c.qr_scans_necessarios ?? c.resgates_necessarios ?? 0;

      return {
        id: c.id,
        titulo: c.titulo,
        descricao: c.descricao,
        icone: c.icone,
        pontos_necessarios: requisito,
        desbloqueada: !!status?.desbloqueada,
        data_desbloqueio: status?.data_desbloqueio || null,
      };
    });
  }
}
