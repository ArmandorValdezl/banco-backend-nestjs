import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    // 1. Obtenemos el secreto del ConfigService
    const secret = configService.get<string>('JWT_SECRET');

    // 2. Si no existe, lanzamos un error claro.
    if (!secret) {
      throw new Error('JWT_SECRET no está definido en el archivo .env');
    }

    // 3. Si existe, lo usamos en la configuración.
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret, // Ahora TypeScript sabe que 'secret' es un string.
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}