import { MiddlewareConsumer, Module, type NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { ConquistaModule } from './modules/conquista/conquista.module';
import { QrScanModule } from './modules/qr-scan/qr-scan.module';
import { RankingModule } from './modules/ranking/ranking.module';
import { RecompensaModule } from './modules/recompensa/recompensa.module';
import { ResgateModule } from './modules/resgate/resgate.module';
import { UploadModule } from './modules/upload/upload.module';
import { UserModule } from './modules/user/user.module';
import { validateEnv } from './shared/infrastructure/config/env.schema';
import { PrismaModule } from './shared/infrastructure/prisma/prisma.module';
import { PathTraversalMiddleware } from './shared/presentation/middleware/path-traversal.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        name: 'register',
        ttl: 15 * 60 * 1000,
        limit: 10,
      },
    ]),
    PrismaModule,
    AuthModule,
    UserModule,
    RecompensaModule,
    ResgateModule,
    QrScanModule,
    ConquistaModule,
    RankingModule,
    UploadModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(PathTraversalMiddleware).forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
