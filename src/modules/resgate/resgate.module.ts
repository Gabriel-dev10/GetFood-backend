import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ListarResgatadasUseCase } from './application/use-cases/listar-resgatadas.use-case';
import { ResgatarUseCase } from './application/use-cases/resgatar.use-case';
import { UtilizarUseCase } from './application/use-cases/utilizar.use-case';
import { ResgateController } from './presentation/resgate.controller';

@Module({
  imports: [AuthModule],
  controllers: [ResgateController],
  providers: [ListarResgatadasUseCase, ResgatarUseCase, UtilizarUseCase],
})
export class ResgateModule {}
