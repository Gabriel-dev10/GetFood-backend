import { Module } from '@nestjs/common';
import { ListDisponiveisUseCase } from './application/use-cases/list-disponiveis.use-case';
import { RecompensaController } from './presentation/recompensa.controller';

@Module({
  controllers: [RecompensaController],
  providers: [ListDisponiveisUseCase],
})
export class RecompensaModule {}
