import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config'; 
import { SequelizeModule } from '@nestjs/sequelize'; 
import { UsersModule } from './users/users.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
        
    ConfigModule.forRoot({
      isGlobal: true,
    }),

   
    SequelizeModule.forRoot({
      dialect: 'postgres',
      uri: process.env.DATABASE_URL, // Seguimos usando nuestra URL del .env
      
      // ¡Aquí está la magia! Le decimos a Sequelize que use SSL.
      dialectOptions: {
        ssl: {
          require: true,
          // Esta opción evita errores en algunos entornos de desarrollo.
          rejectUnauthorized: false 
        }
      },
      
      autoLoadModels: true, 
      synchronize: true, 
    }),

   
    UsersModule,

   
    TransactionsModule,

   
    AuthModule,

   
    MailModule,

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
