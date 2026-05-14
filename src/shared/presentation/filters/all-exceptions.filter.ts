import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { DomainError } from '../../domain/errors/domain.error';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = 500;
    let message: string | object = 'Erro interno do servidor.';
    let errorName = 'InternalServerError';

    if (exception instanceof DomainError) {
      status = exception.statusCode;
      message = exception.message;
      errorName = exception.name;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resp = exception.getResponse();
      message = typeof resp === 'string' ? resp : resp;
      errorName = exception.name;
    } else if (exception instanceof ZodError) {
      status = 422;
      message = exception.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
      errorName = 'ValidationError';
    } else if (exception instanceof Error) {
      message = exception.message;
      errorName = exception.name;
    }

    this.logger.error(
      `${request.method} ${request.url} → ${status} ${errorName}: ${typeof message === 'string' ? message : JSON.stringify(message)}`,
    );

    response.status(status).json({
      statusCode: status,
      error: errorName,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
