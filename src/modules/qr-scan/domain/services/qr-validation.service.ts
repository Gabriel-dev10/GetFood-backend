import { createHmac } from 'node:crypto';

export interface ValidatedQR {
  idMaquina: string;
  pontosGanhos: number;
  timestampGeracao: number;
}

export class QrValidationService {
  static validate(codigoQR: string, secret: string): ValidatedQR {
    const partes = codigoQR.split('-');
    if (partes.length !== 5) throw new Error('Formato de QR Code inválido');

    const [idMaquina, pontosStr, timestampBase36, nonce, assinaturaRecebida] = partes;
    const pontosGanhos = parseInt(pontosStr, 10);

    if (Number.isNaN(pontosGanhos) || pontosGanhos <= 0 || pontosGanhos > 1000) {
      throw new Error('Pontuação inválida');
    }

    const payload = `${idMaquina}-${pontosStr}-${timestampBase36}-${nonce}`;
    const assinaturaCalculada = createHmac('sha256', secret)
      .update(payload)
      .digest('hex')
      .toUpperCase()
      .substring(0, 6);

    if (assinaturaRecebida !== assinaturaCalculada) {
      throw new Error('QR Code fraudado ou corrompido!');
    }

    const timestampGeracao = parseInt(timestampBase36, 36) * 1000;
    if (Date.now() - timestampGeracao > 600_000) {
      throw new Error('Este QR Code expirou!');
    }

    return { idMaquina, pontosGanhos, timestampGeracao };
  }
}
