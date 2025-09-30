import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from './models/transaction.model';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UsersService } from '../users/users.service';
import { Sequelize } from 'sequelize-typescript';
import { User } from '../users/models/user.model';
import { Op } from 'sequelize';
import { MailService } from '../mail/mail.service';

@Injectable()
export class TransactionsService {
  constructor(
    private usersService: UsersService,
    private sequelize: Sequelize,
    @InjectModel(Transaction)
    private transactionModel: typeof Transaction,
    private mailService: MailService,
  ) {}

  async create(createTransactionDto: CreateTransactionDto, senderId: string) {
  const { receiverAccountNumber, amount } = createTransactionDto;

  try {
    // --- 1. EJECUTAMOS LA TRANSACCIÓN DE FORMA SEGURA ---
    const result = await this.sequelize.transaction(async (t) => {
      const sender = await this.usersService.findOneById(senderId);
      const receiver = await this.usersService.findOneByAccountNumber(receiverAccountNumber);

      if (!receiver) {
        throw new NotFoundException('La cuenta de destino no existe.');
      }
      if (sender.id === receiver.id) {
        throw new BadRequestException('No puedes transferirte dinero a ti mismo.');
      }
      if (sender.balance < amount) {
        throw new BadRequestException('Saldo insuficiente.');
      }

    //   console.log(`--- ANTES DE ACTUALIZAR ---`);
    //   console.log(`Remitente (${sender.name}): Saldo = ${sender.balance}`);
    //   console.log(`Destinatario (${receiver.name}): Saldo = ${receiver.balance}`);
    //   console.log(`Monto a transferir: ${amount}`);


      const newSenderBalance = Number(sender.balance) - amount;
      const newReceiverBalance = Number(receiver.balance) + amount;

        // console.log(`--- VALORES CALCULADOS ---`);
        // console.log(`Nuevo saldo remitente: ${newSenderBalance}`);
        // console.log(`Nuevo saldo destinatario: ${newReceiverBalance}`);

        // --- EJECUCIÓN DE LA TRANSFERENCIA ---
  await sender.update({ balance: newSenderBalance }, { transaction: t });
  await receiver.update({ balance: newReceiverBalance }, { transaction: t });
        
      const newTransaction = await this.transactionModel.create({
        sender_id: sender.id,
        receiver_id: receiver.id,
        amount,
      }, { transaction: t });

      return newTransaction;
    });

    // --- 2. ENVIAMOS LOS CORREOS DESPUÉS DEL ÉXITO ---
    // Volvemos a buscar los datos frescos para asegurar que tenemos los saldos actualizados.
    const updatedSender = await this.usersService.findOneById(senderId);
    const updatedReceiver = await this.usersService.findOneByAccountNumber(receiverAccountNumber);

    if (updatedSender && updatedReceiver) {
      try {
        await this.mailService.sendTransferNotification(updatedSender, updatedReceiver, amount);
      } catch (emailError) {
        console.error('La transacción fue exitosa, pero falló el envío de correos:', emailError);
      }
    }

    return result;
    
  } catch (error) {
    console.error('--- ERROR DETALLADO DE LA TRANSACCIÓN ---:', error);
    if (error instanceof BadRequestException || error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Ocurrió un error al procesar la transacción.');
  }
}

  async findAllForUser(userId: string) {
    return this.transactionModel.findAll({
      where: {
        [Op.or]: [{ sender_id: userId }, { receiver_id: userId }],
      },
      order: [['transactionDate', 'DESC']],
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'name', 'account_number'],
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'name', 'account_number'],
        },
      ],
    });
  }

  async findOneByIdForUser(transactionId: string, userId: string) {
    const transaction = await this.transactionModel.findOne({
      where: { id: transactionId },
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'name', 'account_number'],
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'name', 'account_number'],
        },
      ],
    });

    if (!transaction) {
      throw new NotFoundException('Transacción no encontrada.');
    }

    if (transaction.sender_id !== userId && transaction.receiver_id !== userId) {
      throw new NotFoundException('No tienes permiso para ver esta transacción.');
    }

    return transaction;
  }
}