import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import * as fs from 'fs/promises';
import * as path from 'path'
import { Request, Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';




export class check_registration implements CanActivate{
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const check_cookie: Request = context.switchToHttp().getRequest()
        const res: Response = context.switchToHttp().getResponse()
        const result_cookie = check_cookie.cookies['username']
        if(result_cookie){
            res.redirect('/')
            return false
        }
        else{
            return true
        }
    }
}