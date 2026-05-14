import { Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { type AuthenticatedUser, CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { DesbloquearConquistasUseCase } from '../application/use-cases/desbloquear.use-case';
import { ListarConquistasUseCase } from '../application/use-cases/listar-conquistas.use-case';

@Controller('conquistas')
@UseGuards(JwtAuthGuard)
export class ConquistaController {
  constructor(
    private readonly listarUC: ListarConquistasUseCase,
    private readonly desbloquearUC: DesbloquearConquistasUseCase,
  ) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.listarUC.execute(user.id);
  }

  @Post('desbloquear')
  @HttpCode(200)
  desbloquear(@CurrentUser() user: AuthenticatedUser) {
    return this.desbloquearUC.execute(user.id);
  }
}
