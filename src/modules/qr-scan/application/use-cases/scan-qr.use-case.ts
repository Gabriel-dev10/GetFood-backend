import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BadRequestError, ConflictError, NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { Nivel } from '../../../user/domain/value-objects/nivel.vo';
import { QrValidationService } from '../../domain/services/qr-validation.service';

export interface ScanQrInput {
  userId: number;
  codigoQR: string;
}

@Injectable()
export class ScanQrUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async execute({ userId, codigoQR }: ScanQrInput) {
    const secret = this.config.get<string>('QR_HMAC_SECRET') ?? 'chave_secreta_geracao_pontos_2026';

    let parsed: ReturnType<typeof QrValidationService.validate>;
    try {
      parsed = QrValidationService.validate(codigoQR, secret);
    } catch (e) {
      throw new BadRequestError(e instanceof Error ? e.message : 'QR Code inválido');
    }

    const usuario = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, pontos_total: true, pontos_acumulados: true },
    });
    if (!usuario) throw new NotFoundError('Usuário não encontrado');

    const scanExistente = await this.prisma.qr_scans.findFirst({
      where: { codigo_qr: codigoQR },
    });
    if (scanExistente) {
      throw new ConflictError('Este QR Code já foi utilizado!');
    }

    const novoAcumulado = (usuario.pontos_acumulados || 0) + parsed.pontosGanhos;
    const novoNivel = Nivel.fromPontos(novoAcumulado).data.nivel;

    const usuarioAtualizado = await this.prisma.$transaction(async tx => {
      await tx.qr_scans.create({
        data: {
          usuario_id: usuario.id,
          codigo_qr: codigoQR,
          pontos_ganhos: parsed.pontosGanhos,
          data_scan: new Date(),
        },
      });

      return tx.user.update({
        where: { id: usuario.id },
        data: {
          pontos_total: { increment: parsed.pontosGanhos },
          pontos_acumulados: { increment: parsed.pontosGanhos },
          nivel: novoNivel,
          dataUltimaModificacao: new Date(),
        },
        select: {
          id: true,
          name: true,
          pontos_total: true,
          pontos_acumulados: true,
          nivel: true,
        },
      });
    });

    await this.prisma.$executeRaw`
      INSERT INTO estatisticas_usuario (usuario_id, total_qr_scans, ultima_atividade)
      VALUES (${usuario.id}, 1, NOW())
      ON DUPLICATE KEY UPDATE
        total_qr_scans = total_qr_scans + 1,
        ultima_atividade = NOW()
    `;

    await this.prisma.$executeRaw`
      INSERT INTO atividades_usuario (usuario_id, tipo_atividade, descricao, pontos_ganhos)
      VALUES (${usuario.id}, 'scan_qr', 'QR Code escaneado', ${parsed.pontosGanhos})
    `;

    return {
      success: true,
      message: `+${parsed.pontosGanhos} pontos!`,
      pontosGanhos: parsed.pontosGanhos,
      pontosTotal: usuarioAtualizado.pontos_total,
      novoNivel: usuarioAtualizado.nivel,
      usuario: usuarioAtualizado,
    };
  }
}
