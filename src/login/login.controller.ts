import { Body, Controller, Get, Post, Redirect, Render, Res, UseGuards } from '@nestjs/common';
import { LoginService } from './login.service';
import { check_registration } from '../registration/registration_login.guard';
import { DTO_login } from '../../DTO_global/DTO_login';
import { Response } from 'express';


@Controller('login')
export class LoginController {
    constructor(private readonly service: LoginService){}


    @Get()
    @UseGuards(check_registration)
    @Render('login')
    login(){}

    @Post()
    @Redirect()
    async search_userInDB(@Body() data:DTO_login,@Res() res:Response){
        await this.service.login_user(data,res)
        return { url: '/' }
    }

}
