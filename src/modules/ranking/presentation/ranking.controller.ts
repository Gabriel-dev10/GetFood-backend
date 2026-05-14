import { Controller, Get } from '@nestjs/common';
import { GetTop10UseCase } from '../application/use-cases/get-top10.use-case';

@Controller('ranking')
export class RankingController {
  constructor(private readonly topUC: GetTop10UseCase) {}

  @Get()
  top() {
    return this.topUC.execute();
  }
}
