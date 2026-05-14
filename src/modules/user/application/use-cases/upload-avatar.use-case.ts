import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Injectable } from '@nestjs/common';
import { BadRequestError, NotFoundError } from '../../../../shared/domain/errors/domain.error';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const normalizaNomeDoArquivo = (name: string): string => name.replace(/[^a-zA-Z0-9.]/g, '_');

@Injectable()
export class UploadAvatarUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: number, file: Express.Multer.File): Promise<{ url: string; success: true }> {
    if (!file) throw new BadRequestError('Arquivo não enviado');

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestError('Arquivo muito grande (Máximo 5MB)');
    }
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestError('O arquivo deve ser uma imagem');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('Usuário não encontrado');

    const fileName = `${normalizaNomeDoArquivo(user.email)}.jpg`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'profile');
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, file.buffer);

    const url = `/images/uploads/profile/${fileName}`;
    await this.prisma.user.update({
      where: { id: userId },
      data: { image: url },
    });

    return { url, success: true };
  }
}
