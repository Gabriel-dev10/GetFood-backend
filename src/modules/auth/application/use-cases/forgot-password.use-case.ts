import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { ResetToken } from '../../domain/value-objects/reset-token.vo';
import { MailerService } from '../../infrastructure/mailer/nodemailer.adapter';

@Injectable()
export class ForgotPasswordUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: MailerService,
    private readonly config: ConfigService,
  ) {}

  async execute(email: string): Promise<{ message: string }> {
    const generic = 'Se um usuário com este e-mail existir, um link de redefinição será enviado.';

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { message: generic };
    }

    const token = ResetToken.generate();

    await this.prisma.user.update({
      where: { email },
      data: {
        tokenSenha: token.hashed,
        dataSenha: token.expiresAt,
      },
    });

    const frontUrl = this.config.get<string>('FRONTEND_URL');
    const resetURL = `${frontUrl}/login/redefinir-senha?token=${token.raw}`;

    await this.mailer.sendResetPassword(email, resetURL);

    return { message: generic };
  }
}
