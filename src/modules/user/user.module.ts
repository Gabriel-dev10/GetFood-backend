import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GetPontosUseCase } from './application/use-cases/get-pontos.use-case';
import { UpdateProfileUseCase } from './application/use-cases/update-profile.use-case';
import { UploadAvatarUseCase } from './application/use-cases/upload-avatar.use-case';
import { UserController } from './presentation/user.controller';

@Module({
  imports: [AuthModule],
  controllers: [UserController],
  providers: [GetPontosUseCase, UpdateProfileUseCase, UploadAvatarUseCase],
})
export class UserModule {}
