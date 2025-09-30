// src/transactions/models/transaction.model.ts

import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  IsUUID,
  Default,
  ForeignKey,
  BelongsTo,
  AllowNull,
} from 'sequelize-typescript';
import { User } from '../../users/models/user.model'; // ¡Ojo a la ruta para importar User!

@Table({
  tableName: 'transactions',
  timestamps: false, // No usaremos createdAt/updatedAt, solo la fecha de la transacción
})
export class Transaction extends Model {
  @IsUUID(4)
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column
  declare id: string;

  // --- Relación con el usuario que envía ---
  @ForeignKey(() => User) // Le dice a Sequelize que esta es una clave foránea.
  @AllowNull(false)
  @Column
  declare sender_id: string;

  @BelongsTo(() => User, 'sender_id') // Define la relación.
  declare sender: User;

  // --- Relación con el usuario que recibe ---
  @ForeignKey(() => User)
  @AllowNull(false)
  @Column
  declare receiver_id: string;

  @BelongsTo(() => User, 'receiver_id')
  declare receiver: User;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  declare amount: number;

  @Default(DataType.NOW) // Por defecto, se registrará la fecha y hora actual.
  @Column({ field: 'transaction_date' }) // Mapea al nombre de columna del PDF.
  declare transactionDate: Date;
}