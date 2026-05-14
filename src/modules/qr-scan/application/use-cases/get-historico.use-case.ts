import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class GetHistoricoUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number) {
    const [scans, estatisticas] = await Promise.all([
      this.prisma.qr_scans.findMany({
        where: { usuario_id: userId },
        orderBy: { data_scan: 'desc' },
        take: 50,
      }),
      this.prisma.estatisticas_usuario.findUnique({
        where: { usuario_id: userId },
      }),
    ]);

    return { scans, estatisticas };
  }
}
