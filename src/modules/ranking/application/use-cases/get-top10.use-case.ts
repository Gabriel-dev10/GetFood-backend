import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class GetTop10UseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute() {
    const [topXP, topGastos, usuariosComConquistas] = await Promise.all([
      this.prisma.user.findMany({
        take: 10,
        orderBy: { pontos_acumulados: 'desc' },
        select: {
          id: true,
          name: true,
          image: true,
          pontos_acumulados: true,
          nivel: true,
        },
      }),
      this.prisma.user.findMany({
        take: 10,
        orderBy: { pontos_gastos: 'desc' },
        select: {
          id: true,
          name: true,
          image: true,
          pontos_gastos: true,
          nivel: true,
        },
      }),
      this.prisma.user.findMany({
        take: 50,
        where: { usuarios_conquistas: { some: { desbloqueada: true } } },
        select: {
          id: true,
          name: true,
          image: true,
          nivel: true,
          usuarios_conquistas: {
            where: { desbloqueada: true },
            select: { data_desbloqueio: true },
          },
        },
      }),
    ]);

    const topConquistas = usuariosComConquistas
      .map(u => {
        const ultimaData = u.usuarios_conquistas.reduce((max, curr) => {
          const t = curr.data_desbloqueio ? new Date(curr.data_desbloqueio).getTime() : 0;
          return t > max ? t : max;
        }, 0);

        return {
          id: u.id,
          name: u.name,
          image: u.image,
          nivel: u.nivel,
          total_conquistas: u.usuarios_conquistas.length,
          ultima_conquista_time: ultimaData,
        };
      })
      .sort((a, b) => {
        if (b.total_conquistas !== a.total_conquistas) {
          return b.total_conquistas - a.total_conquistas;
        }
        return a.ultima_conquista_time - b.ultima_conquista_time;
      })
      .slice(0, 10);

    return { xp: topXP, gastos: topGastos, conquistas: topConquistas };
  }
}
