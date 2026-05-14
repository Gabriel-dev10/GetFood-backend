import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards, UsePipes } from '@nestjs/common';
import { ZodValidationPipe } from '../../../shared/presentation/pipes/zod-validation.pipe';
import { type AuthenticatedUser, CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { type ResgatarDto, resgatarSchema } from '../application/dtos/resgate.dto';
import { ListarResgatadasUseCase } from '../application/use-cases/listar-resgatadas.use-case';
import { ResgatarUseCase } from '../application/use-cases/resgatar.use-case';
import { UtilizarUseCase } from '../application/use-cases/utilizar.use-case';

@Controller('resgates')
@UseGuards(JwtAuthGuard)
export class ResgateController {
  constructor(
    private readonly listarUC: ListarResgatadasUseCase,
    private readonly resgatarUC: ResgatarUseCase,
    private readonly utilizarUC: UtilizarUseCase,
  ) {}

  @Get('me')
  meusResgates(@CurrentUser() user: AuthenticatedUser) {
    return this.listarUC.execute(user.id);
  }

  @Post()
  @UsePipes(new ZodValidationPipe(resgatarSchema))
  resgatar(@CurrentUser() user: AuthenticatedUser, @Body() dto: ResgatarDto) {
    return this.resgatarUC.execute({ userId: user.id, recompensaId: dto.recompensaId });
  }

  @Patch(':id/utilizar')
  utilizar(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseIntPipe) id: number) {
    return this.utilizarUC.execute(user.id, id);
  }
}
