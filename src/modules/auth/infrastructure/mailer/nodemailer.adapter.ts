import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter: Transporter;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('EMAIL_SERVER_HOST');
    const port = Number(this.config.get<number>('EMAIL_SERVER_PORT'));
    const user = this.config.get<string>('EMAIL_SERVER_USER');
    const pass = this.config.get<string>('EMAIL_SERVER_PASSWORD');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: this.config.get<string>('NODE_ENV') === 'production',
      },
    });
  }

  async sendResetPassword(to: string, resetURL: string): Promise<void> {
    const from = this.config.get<string>('EMAIL_FROM');
    await this.transporter.sendMail({
      from,
      to,
      subject: 'Redefinição de Senha - .GetFood',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
          <h2>Redefinição de Senha</h2>
          <p>Você solicitou uma redefinição de senha. Clique no botão abaixo para criar uma nova senha:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetURL}" style="background-color: #eab308; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Redefinir Senha</a>
          </div>
          <p>Ou copie e cole o link abaixo no seu navegador:</p>
          <p>${resetURL}</p>
          <p>Este link expira em 10 minutos. Se você não solicitou esta alteração, ignore este e-mail.</p>
        </div>`,
    });
  }
}
