// src/users/users.controller.ts

import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('users') // Prefijo para todas las rutas de este controlador: /users
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register') // Esto crea el endpoint: POST /users/register
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // @UseGuards(AuthGuard('jwt'))
  // @Get('me')
  // // Añadimos el tipo explícito a 'req'
  // getProfile(@Request() req: { user: { userId: string; email: string } }) {
  //   // req.user es el objeto que retornamos en el método validate() de JwtStrategy
  //   return this.usersService.findOneById(req.user.userId);
  // }
  @UseGuards(AuthGuard('jwt'))
@Get('me')
async getProfile(@Request() req: { user: { userId: string; email: string } }) {
  const user = await this.usersService.findOneById(req.user.userId);
  
  // Aquí es donde quitamos la contraseña, justo antes de enviarla.
  const { password, ...result } = user.get({ plain: true });
  return result;
}
}