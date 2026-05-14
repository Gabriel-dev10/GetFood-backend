import { ForbiddenException, Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class PathTraversalMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction): void {
    const { url } = req;
    if (url.includes('..') || url.includes('%2e%2e')) {
      throw new ForbiddenException('Forbidden Path');
    }
    next();
  }
}
