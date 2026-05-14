import { Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { Nivel } from '../../domain/value-objects/nivel.vo';

@Injectable()
export class GetPontosUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number) {
    const usuario = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        pontos_total: true,
        pontos_acumulados: true,
        pontos_gastos: true,
        nivel: true,
        image: true,
      },
    });

    if (!usuario) throw new NotFoundError('Usuário não encontrado');

    if (usuario.pontos_total > 0 && usuario.pontos_acumulados === 0) {
      const pontosReais = usuario.pontos_total + usuario.pontos_gastos;
      const dadosNivel = Nivel.fromPontos(pontosReais);

      await this.prisma.user.update({
        where: { id: usuario.id },
        data: {
          pontos_acumulados: pontosReais,
          nivel: dadosNivel.data.nivel,
        },
      });

      return {
        ...usuario,
        pontos_acumulados: pontosReais,
        nivel: dadosNivel.data.nivel,
      };
    }

    return usuario;
  }
}
