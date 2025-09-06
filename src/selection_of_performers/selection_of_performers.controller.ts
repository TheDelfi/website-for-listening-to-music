import { Body, Controller, Get, Post, Render, Req, Res, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';
import { Repository } from 'typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Request, Response } from 'express';
import { SelectionOfPerformersService } from './selection_of_performers.service';
import { check_login } from 'src/add_music/add_music.guard';
import { check_login_executors_controller } from './executor_check.dto';



@Controller('selection-of-performers')
export class SelectionOfPerformersController {
    constructor(private readonly service: SelectionOfPerformersService){}
    
    
    @Get()
    @Render('select_favorite_executor')
    async select_favorite_executor_page(@Req() req:Request){
        
        const res = await this.service.show_list_selections_executors(req)
        return {
            executors:res
        }
    }


    @Post()
    async add_favorite_executor(@Req() req:Request,@Body() body:any,@Res() res:Response){
        
        this.service.add_new_executor(req,body,res)
        

    }

    @Post('search')
    async search_request(@Body() body:any ){

        const result = await this.service.search_executor(body)
        return {executors:result}
    }
}
