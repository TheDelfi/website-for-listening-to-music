import { Body, Controller, Get, Post, Redirect, Render, Req, Res, UseGuards } from '@nestjs/common';
import { AddMusicGenreService } from './add_music_genre.service';
import { DTO_music_genre } from '../../DTO_global/DTO_music.genre';
import { check_login } from '../add_music/add_music.guard';
import { Request, Response } from 'express';
import { url } from 'inspector';

@Controller('musgen')
export class AddMusicGenreController {
    constructor(private readonly service:AddMusicGenreService){}

    @Get()
    @UseGuards(check_login)
    @Render('add_music_genre')
    show_add_genre(){}

    @Post()
    @Redirect()
    add_genre(@Body() data:DTO_music_genre){
        this.service.add_new_genre(data)
        return {url:'/'}
    }

    @Post('exit_acc')
    @Redirect()
    async exit(@Res() res:Response,@Req() req:Request){
        
        await res.clearCookie('username', {
            path: '/',  // ← Критически важно!
            secure: true,
            httpOnly: true
        })
        return {url: '/musgen'}

    }
}
