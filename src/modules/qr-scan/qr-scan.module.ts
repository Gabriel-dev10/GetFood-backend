import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GetHistoricoUseCase } from './application/use-cases/get-historico.use-case';
import { ScanQrUseCase } from './application/use-cases/scan-qr.use-case';
import { QrScanController } from './presentation/qr-scan.controller';

@Module({
  imports: [AuthModule],
  controllers: [QrScanController],
  providers: [ScanQrUseCase, GetHistoricoUseCase],
})
export class QrScanModule {}
