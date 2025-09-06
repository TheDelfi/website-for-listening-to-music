import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import * as fs from 'fs/promises';
import * as path from 'path'
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SelectionOfPerformersService } from '../selection_of_performers/selection_of_performers.service';




export class check_login_executors_controller implements CanActivate{
    constructor(private readonly service:SelectionOfPerformersService,){}

    async canActivate(context: ExecutionContext):Promise<boolean> {
        const check_cookie: Request = context.switchToHttp().getRequest()
        const check_executors_favorite = await this.service.read_favorite_executor(check_cookie)
        console.log(333)
        if(check_executors_favorite){
            return false
        }
        else{
            return true
        }
}

    }