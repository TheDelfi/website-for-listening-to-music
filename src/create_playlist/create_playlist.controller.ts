import { Body, Controller, Get, Post, Redirect, Render, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { CreatePlaylistService } from './create_playlist.service';
import { check_login } from '../add_music/add_music.guard';
import { Request, Response } from 'express';
import { DTO_playlist } from '../../DTO_global/DTO_playlist.create';
import { FileInterceptor } from '@nestjs/platform-express';


@Controller('cpl')
export class CreatePlaylistController {
    constructor(private readonly service:CreatePlaylistService){}

    @Get()
    @UseGuards(check_login)
    @Render('create_playlist')
    Get_create_playlist(){}

    @Post()
    @UseInterceptors(FileInterceptor('playlist_file'))
    @Redirect()
    async Post_create_playlist(@Body() body:DTO_playlist,@Req() req:Request,@UploadedFile() file?:Express.Multer.File){
        await this.service.create_playlist(body,req,file)
        return { url: '/' }
    }
}
