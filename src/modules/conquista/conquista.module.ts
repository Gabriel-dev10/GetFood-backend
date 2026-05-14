import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DesbloquearConquistasUseCase } from './application/use-cases/desbloquear.use-case';
import { ListarConquistasUseCase } from './application/use-cases/listar-conquistas.use-case';
import { ConquistaController } from './presentation/conquista.controller';

@Module({
  imports: [AuthModule],
  controllers: [ConquistaController],
  providers: [ListarConquistasUseCase, DesbloquearConquistasUseCase],
})
export class ConquistaModule {}
