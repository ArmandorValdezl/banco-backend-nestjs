import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { User } from '../users/models/user.model';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendUserWelcome(user: User) {
    await this.mailerService.sendMail({
      to: user.email,
      subject: '¡Bienvenido a nuestro Banco!',
      template: '../../src/templates/welcome.pug', 
      context: {
        name: user.name, 
      },
    });
  }

  async sendTransferNotification(sender: User, receiver: User, amount: number) {
  // Correo para el que envía
  await this.mailerService.sendMail({
    to: sender.email,
    subject: `Confirmación de Transferencia Enviada por ${amount}`,
    template: '../../src/templates/transfer-sent.pug',
    context: {
      senderName: sender.name,
      receiverName: receiver.name,
      amount: amount,
      senderBalance: sender.balance,
    },
  });

  // Correo para el que recibe
  await this.mailerService.sendMail({
    to: receiver.email,
    subject: `¡Has recibido ${amount} de ${sender.name}!`,
    template: '../../src/templates/transfer-received.pug',
    context: {
      receiverName: receiver.name,
      senderName: sender.name,
      amount: amount,
      receiverBalance: receiver.balance,
    },
  });
}

}