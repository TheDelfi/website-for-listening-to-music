import { Body, Controller, Get, Post, Redirect, Render, Res, UseGuards } from '@nestjs/common';
import { RegistrationService } from './registration.service';
import { InjectRepository } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Repository } from 'typeorm';
import { DTO_registration } from '../../DTO_global/DTO_registration';
import { Response } from 'express';
import { url } from 'inspector';
import { check_registration } from './registration_login.guard';


@Controller('registration')
export class RegistrationController {
    constructor(
        private readonly service:RegistrationService,
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
    ){}


    @Get()
    @UseGuards(check_registration)
    @Render('registration') 
    registration(){}

    @Post()
    @Redirect()
    create_user(@Body() data:DTO_registration,@Res() res:Response){
        this.service.POST_registration(data,res)
        return { url: '/selection-of-performers' }
    }
}
