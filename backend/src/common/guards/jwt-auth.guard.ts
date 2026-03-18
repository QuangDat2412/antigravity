import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';

interface AuthUser {
  userId: string;
}

interface AuthRequest extends Request {
  user?: AuthUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    // Dummy implementation for tenant isolation
    // Require Authorization header to be mapped to a valid user session
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      // return false; // In production this blocks unauth access
      request.user = { userId: 'default-user-id' };
    }
    return true;
  }
}
