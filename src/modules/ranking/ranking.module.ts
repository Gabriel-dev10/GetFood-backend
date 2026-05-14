import { Module } from '@nestjs/common';
import { GetTop10UseCase } from './application/use-cases/get-top10.use-case';
import { RankingController } from './presentation/ranking.controller';

@Module({
  controllers: [RankingController],
  providers: [GetTop10UseCase],
})
export class RankingModule {}
