// src/users/models/user.model.ts

import {
  Table,
  Column,
  Model,
  PrimaryKey,
  DataType,
  IsUUID,
  Default,
  AllowNull,
  Unique,
  BeforeCreate,
} from 'sequelize-typescript';
import * as bcrypt from 'bcrypt';

// Función para generar el número de cuenta (del PDF)
function generateAccountNumber() {
  const timestamp = Date.now().toString().slice(-8); // últimos 8 dígitos del timestamp
  const randomDigits = Math.floor(100000 + Math.random() * 900000).toString(); // 6 dígitos
  return timestamp + randomDigits; // Número de cuenta de 14 dígitos
}

@Table({
  tableName: 'users', // Nombre de la tabla en la base de datos
  timestamps: true, // Nos crea las columnas createdAt y updatedAt automáticamente
})
export class User extends Model {
  @IsUUID(4)
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column
  declare id: string;

  @AllowNull(false)
  @Column
  declare name: string;

  @AllowNull(false)
  @Unique
  @Column
  declare email: string;

  @AllowNull(false)
  @Column
  declare password: string;

  @AllowNull(false)
  @Unique
  @Default(generateAccountNumber) 
  @Column
  declare account_number: string;

  @AllowNull(false)
  @Default(1000.0) // Quierodarle un saldo inicial a los nuevos usuarios :)
  @Column(DataType.DECIMAL(10, 2))
  declare balance: number;

  
  @BeforeCreate
  static async hashPassword(instance: User) {
    const salt = await bcrypt.genSalt();
    instance.password = await bcrypt.hash(instance.password, salt);
  }
}