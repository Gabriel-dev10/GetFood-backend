import { Controller, Get } from '@nestjs/common';
import { ListDisponiveisUseCase } from '../application/use-cases/list-disponiveis.use-case';

@Controller('recompensas')
export class RecompensaController {
  constructor(private readonly listUC: ListDisponiveisUseCase) {}

  @Get()
  list() {
    return this.listUC.execute();
  }
}
