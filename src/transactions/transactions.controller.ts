import { Controller, Post, Body, UseGuards, Request, Get, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto, @Request() req) {
    const senderId = req.user.userId;
    return this.transactionsService.create(createTransactionDto, senderId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAll(@Request() req) {
    const userId = req.user.userId;
    return this.transactionsService.findAllForUser(userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id') // La ruta será, por ejemplo, /transactions/uuid-de-la-transaccion
  findOne(@Param('id') transactionId: string, @Request() req) {
    const userId = req.user.userId;
    return this.transactionsService.findOneByIdForUser(transactionId, userId);
}

}