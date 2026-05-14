export interface NivelData {
  nivel: number;
  meta: number;
  inicioNivel: number;
  porcentagem: number;
  pontosRestantes: number;
}

export class Nivel {
  private constructor(public readonly data: NivelData) {}

  static fromPontos(pontosAcumulados: number): Nivel {
    const nivelAtual = Math.floor(Math.sqrt(pontosAcumulados / 50)) + 1;
    const inicioNivel = 50 * (nivelAtual - 1) ** 2;
    const metaProximoNivel = 50 * nivelAtual ** 2;
    const pontosNesteNivel = pontosAcumulados - inicioNivel;
    const totalNecessarioNesteNivel = metaProximoNivel - inicioNivel;

    let porcentagem = 0;
    if (totalNecessarioNesteNivel > 0) {
      porcentagem = Math.min(100, Math.max(0, (pontosNesteNivel / totalNecessarioNesteNivel) * 100));
    }

    return new Nivel({
      nivel: nivelAtual,
      meta: metaProximoNivel,
      inicioNivel,
      porcentagem: Math.round(porcentagem * 10) / 10,
      pontosRestantes: metaProximoNivel - pontosAcumulados,
    });
  }
}
