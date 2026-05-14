import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class DesbloquearConquistasUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number) {
    const usuario = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, pontos_total: true },
    });
    if (!usuario) throw new NotFoundError('Usuário não encontrado');

    const [totalQrScans, totalResgates, conquistas] = await Promise.all([
      this.prisma.qr_scans.count({ where: { usuario_id: usuario.id } }),
      this.prisma.resgates.count({ where: { usuario_id: usuario.id } }),
      this.prisma.conquistas.findMany({ where: { ativo: true } }),
    ]);

    for (const conquista of conquistas) {
      let desbloquear = false;

      if (conquista.pontos_necessarios !== null) {
        desbloquear = usuario.pontos_total >= (conquista.pontos_necessarios ?? 0);
      } else if (conquista.qr_scans_necessarios !== null) {
        desbloquear = totalQrScans >= (conquista.qr_scans_necessarios ?? 0);
      } else if (conquista.resgates_necessarios !== null) {
        desbloquear = totalResgates >= (conquista.resgates_necessarios ?? 0);
      }

      if (!desbloquear) continue;

      const statusAtual = await this.prisma.usuarios_conquistas.findUnique({
        where: {
          usuario_id_conquista_id: { usuario_id: usuario.id, conquista_id: conquista.id },
        },
        select: { desbloqueada: true },
      });

      if (!statusAtual?.desbloqueada) {
        await this.prisma.usuarios_conquistas.upsert({
          where: {
            usuario_id_conquista_id: { usuario_id: usuario.id, conquista_id: conquista.id },
          },
          update: { desbloqueada: true, data_desbloqueio: new Date() },
          create: {
            usuario_id: usuario.id,
            conquista_id: conquista.id,
            desbloqueada: true,
            data_desbloqueio: new Date(),
          },
        });
      }
    }

    return { success: true };
  }
}
