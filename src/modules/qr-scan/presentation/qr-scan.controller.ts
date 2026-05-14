import { Body, Controller, Get, Post, UseGuards, UsePipes } from '@nestjs/common';
import { ZodValidationPipe } from '../../../shared/presentation/pipes/zod-validation.pipe';
import { type AuthenticatedUser, CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { type ScanDto, scanSchema } from '../application/dtos/scan.dto';
import { GetHistoricoUseCase } from '../application/use-cases/get-historico.use-case';
import { ScanQrUseCase } from '../application/use-cases/scan-qr.use-case';

@Controller('qr')
@UseGuards(JwtAuthGuard)
export class QrScanController {
  constructor(
    private readonly scanUC: ScanQrUseCase,
    private readonly historicoUC: GetHistoricoUseCase,
  ) {}

  @Post('scan')
  @UsePipes(new ZodValidationPipe(scanSchema))
  scan(@CurrentUser() user: AuthenticatedUser, @Body() dto: ScanDto) {
    return this.scanUC.execute({ userId: user.id, codigoQR: dto.codigoQR });
  }

  @Get('scan/historico')
  historico(@CurrentUser() user: AuthenticatedUser) {
    return this.historicoUC.execute(user.id);
  }
}
