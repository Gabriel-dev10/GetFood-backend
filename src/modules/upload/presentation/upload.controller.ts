import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ServeImageUseCase } from '../application/use-cases/serve-image.use-case';

@Controller('images')
export class UploadController {
  constructor(private readonly serveUC: ServeImageUseCase) {}

  @Get('*path')
  async serve(@Param('path') segments: string | string[], @Res() res: Response): Promise<void> {
    const parts = Array.isArray(segments) ? segments : [segments];
    const { buffer, contentType } = await this.serveUC.execute(parts);
    res.set({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(buffer);
  }
}
