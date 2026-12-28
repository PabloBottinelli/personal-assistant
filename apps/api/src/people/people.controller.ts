import { Post, Body, Controller, Get } from '@nestjs/common';
import { PeopleService } from './people.service.js';
import { CreatePersonDto } from './dto/create-person.dto.js';

@Controller('people')
export class PeopleController {
  constructor(private readonly peopleService: PeopleService) { }

  @Get()
  findAll() {
    return this.peopleService.findAll();
  }

  @Post()
  create(@Body() dto: CreatePersonDto) {
    return this.peopleService.create(dto);
  }
}