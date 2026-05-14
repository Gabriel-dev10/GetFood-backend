import { Module } from '@nestjs/common';
import { ServeImageUseCase } from './application/use-cases/serve-image.use-case';
import { UploadController } from './presentation/upload.controller';

@Module({
  controllers: [UploadController],
  providers: [ServeImageUseCase],
})
export class UploadModule {}
