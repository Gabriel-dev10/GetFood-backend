import { Body, Controller, Get, Patch, Post, UploadedFile, UseGuards, UseInterceptors, UsePipes } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ZodValidationPipe } from '../../../shared/presentation/pipes/zod-validation.pipe';
import { type AuthenticatedUser, CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { type UpdateProfileDto, updateProfileSchema } from '../application/dtos/update-profile.dto';
import { GetPontosUseCase } from '../application/use-cases/get-pontos.use-case';
import { UpdateProfileUseCase } from '../application/use-cases/update-profile.use-case';
import { UploadAvatarUseCase } from '../application/use-cases/upload-avatar.use-case';

@Controller('usuarios')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(
    private readonly pontosUC: GetPontosUseCase,
    private readonly updateUC: UpdateProfileUseCase,
    private readonly avatarUC: UploadAvatarUseCase,
  ) {}

  @Get('pontos')
  pontos(@CurrentUser() user: AuthenticatedUser) {
    return this.pontosUC.execute(user.id);
  }

  @Patch('me')
  @UsePipes(new ZodValidationPipe(updateProfileSchema))
  update(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateProfileDto) {
    return this.updateUC.execute({ userId: user.id, ...dto });
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  avatar(@CurrentUser() user: AuthenticatedUser, @UploadedFile() file: Express.Multer.File) {
    return this.avatarUC.execute(user.id, file);
  }
}
