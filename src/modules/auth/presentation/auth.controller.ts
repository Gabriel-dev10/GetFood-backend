import { Body, Controller, Delete, Get, HttpCode, Post, Res, UseGuards, UsePipes } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { ZodValidationPipe } from '../../../shared/presentation/pipes/zod-validation.pipe';
import { type LoginDto, loginSchema } from '../application/dtos/login.dto';
import { type RegisterDto, registerSchema } from '../application/dtos/register.dto';
import {
  type DeleteAccountDto,
  deleteAccountSchema,
  type ForgotPasswordDto,
  forgotPasswordSchema,
  type ResetPasswordDto,
  resetPasswordSchema,
} from '../application/dtos/reset-password.dto';
import { DeleteAccountUseCase } from '../application/use-cases/delete-account.use-case';
import { ForgotPasswordUseCase } from '../application/use-cases/forgot-password.use-case';
import { GetMeUseCase } from '../application/use-cases/get-me.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { RegisterUseCase } from '../application/use-cases/register.use-case';
import { ResetPasswordUseCase } from '../application/use-cases/reset-password.use-case';
import { type AuthenticatedUser, CurrentUser } from './decorators/current-user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly config: ConfigService,
    private readonly loginUC: LoginUseCase,
    private readonly registerUC: RegisterUseCase,
    private readonly forgotUC: ForgotPasswordUseCase,
    private readonly resetUC: ResetPasswordUseCase,
    private readonly deleteUC: DeleteAccountUseCase,
    private readonly meUC: GetMeUseCase,
  ) {}

  private setAuthCookie(res: Response, token: string): void {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  @Post('login')
  @HttpCode(200)
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.loginUC.execute(dto);
    this.setAuthCookie(res, token);
    return { user };
  }

  @Post('register')
  @Throttle({ register: { limit: 10, ttl: 15 * 60 * 1000 } })
  @UsePipes(new ZodValidationPipe(registerSchema))
  async register(@Body() dto: RegisterDto) {
    return this.registerUC.execute(dto);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', { path: '/' });
    return { message: 'Logout efetuado.' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.meUC.execute(user.id);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @UsePipes(new ZodValidationPipe(forgotPasswordSchema))
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.forgotUC.execute(dto.email);
  }

  @Post('reset-password')
  @HttpCode(200)
  @UsePipes(new ZodValidationPipe(resetPasswordSchema))
  reset(@Body() dto: ResetPasswordDto) {
    return this.resetUC.execute({ token: dto.token, password: dto.password });
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @UsePipes(new ZodValidationPipe(deleteAccountSchema))
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DeleteAccountDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.deleteUC.execute(user.id, dto.password);
    res.clearCookie('access_token', { path: '/' });
    return result;
  }
}
