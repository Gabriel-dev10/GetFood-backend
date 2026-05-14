import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Injectable } from '@nestjs/common';
import { ForbiddenError, NotFoundError } from '../../../../shared/domain/errors/domain.error';

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export interface ServedImage {
  buffer: Buffer;
  contentType: string;
}

@Injectable()
export class ServeImageUseCase {
  async execute(relPath: string[]): Promise<ServedImage> {
    const safePath = path.normalize(relPath.join(path.sep)).replace(/^(\.\.(\/|\\|$))+/, '');
    const publicDir = path.join(process.cwd(), 'public');
    const filePath = path.join(publicDir, safePath);

    if (!filePath.startsWith(publicDir)) {
      throw new ForbiddenError('Acesso negado');
    }

    try {
      const buffer = await readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';
      return { buffer, contentType };
    } catch {
      throw new NotFoundError('Imagem não encontrada');
    }
  }
}
