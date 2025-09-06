import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import * as fs from 'fs/promises';
import * as path from 'path'
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SelectionOfPerformersService } from '../selection_of_performers/selection_of_performers.service';



@Injectable()
export class check_login implements CanActivate{
    constructor(private readonly service:SelectionOfPerformersService,){}

    async canActivate(context: ExecutionContext):Promise<boolean> {
        const check_cookie: Request = context.switchToHttp().getRequest()
        const url = check_cookie.path
        const res: Response = context.switchToHttp().getResponse()
        const result_cookie = check_cookie.cookies['username']

        if(result_cookie && url !== '/no_auth_page' && url !== '/login' && url !== '/registration'){
            const check_executors_favorite = await this.service.read_favorite_executor(check_cookie)
            
            if(check_executors_favorite && url == '/selection-of-performers'){
                
                res.redirect('/')
                return false
            }
    
            else if(check_executors_favorite && url !== '/selection-of-performers'){
                return true
            }

            else if(!check_executors_favorite && url == '/selection-of-performers' || !check_executors_favorite && url == '/selection-of-performers/search'){
                return true
            }

            else if(!check_executors_favorite && url !== '/selection-of-performers'){
                res.redirect('/selection-of-performers')
                return false
            }

            else{
                console.log('баг')
                return true
            }
        }

        else if(!result_cookie && (url == '/no_auth_page' || url == '/login' || url == '/registration')){
            return true
        }

        else{
            res.redirect('/no_auth_page')
            return false
        }
    }
}