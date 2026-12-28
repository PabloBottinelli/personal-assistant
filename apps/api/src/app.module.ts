import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CategoriesModule } from './categories/categories.module.js';
import { PeopleModule } from './people/people.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CategoriesModule, PeopleModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
