// src/users/users.service.ts
import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './models/user.model';
import { CreateUserDto } from './dto/create-user.dto';
import { NotFoundException } from '@nestjs/common';
import { MailService } from '../mail/mail.service';


@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly mailService: MailService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {

    const existingUser = await this.userModel.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('El correo electrónico ya está registrado.');
    }

  
    const newUser = await this.userModel.create({ ...createUserDto });

    try {
      await this.mailService.sendUserWelcome(newUser);
    } catch (error) {
      console.error('Error al enviar el correo de bienvenida:', error);
    }


    const { password, ...result } = newUser.get({ plain: true });
    return result;
  }

  async findOneByEmail(email: string): Promise<User | null> {
  return this.userModel.findOne({ where: { email } });
}

async findOneById(id: string): Promise<User> {
  const user = await this.userModel.findByPk(id);

  if (!user) {
    throw new NotFoundException('Usuario no encontrado');
  }

  // Simplemente devolvemos el usuario completo, con todos sus métodos y "poderes".
  return user;
}


async findOneByAccountNumber(accountNumber: string): Promise<User | null> {
  return this.userModel.findOne({ where: { account_number: accountNumber } });
}

}