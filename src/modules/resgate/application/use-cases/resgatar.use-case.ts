import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BadRequestError, NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { CodigoOffline } from '../../domain/value-objects/codigo-offline.vo';

export interface ResgatarInput {
  userId: number;
  recompensaId: number;
}

@Injectable()
export class ResgatarUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async execute({ userId, recompensaId }: ResgatarInput) {
    const offlineSecret = this.config.get<string>('OFFLINE_SECRET_KEY') ?? 'marica_2026_OFF';

    const result = await this.prisma.$transaction(async tx => {
      const user = await tx.user.findUnique({ where: { id: userId } });
      const recompensa = await tx.recompensas_disponiveis.findUnique({
        where: { id: recompensaId, ativo: true },
      });

      if (!user) throw new NotFoundError('Usuário não encontrado');
      if (!recompensa) throw new NotFoundError('Recompensa indisponível ou inexistente');
      if (user.pontos_total < recompensa.pontos) throw new BadRequestError('Pontos insuficientes');

      const pontosRestantes = user.pontos_total - recompensa.pontos;
      const novosPontosGastos = user.pontos_gastos + recompensa.pontos;

      await tx.user.update({
        where: { id: userId },
        data: {
          pontos_total: pontosRestantes,
          pontos_gastos: novosPontosGastos,
        },
      });

      const dataHoje = new Date();
      const dataValidade = new Date(dataHoje);
      dataValidade.setMonth(dataValidade.getMonth() + 1);

      const codigo = CodigoOffline.generate(recompensaId, offlineSecret).value;

      await tx.resgates.create({
        data: {
          usuario_id: userId,
          recompensa_id: recompensaId,
          data_resgate: dataHoje,
          data_validade: dataValidade,
          codigo_offline: codigo,
        },
      });

      return { pontosRestantes, codigoGerado: codigo };
    });

    return {
      message: 'Recompensa resgatada com sucesso',
      pontosRestantes: result.pontosRestantes,
      codigoOffline: result.codigoGerado,
    };
  }
}
