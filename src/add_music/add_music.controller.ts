import { Body, Controller, Get, Post, Redirect, Render, Req, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { AddMusicService } from './add_music.service';
import { DTO_music } from '../../DTO_global/DTO_music';
import { Request } from 'express';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { check_login } from './add_music.guard';



@Controller('addmus')
export class AddMusicController {
    constructor(private readonly service:AddMusicService){}

    @Get()
    @UseGuards(check_login)
    @Render('add_music')
    async show_add_music(@Req() req:Request){
        const genres = await this.service.return_all_genres(req)
        return {all_genres:genres[0],all_albums:genres[1]}
    }

    @Post()
    @Redirect()
    @UseInterceptors(FileInterceptor('music_input_file'))
    async add_new_music(@Body() data:DTO_music,@Req() req:Request,@UploadedFile() music: Express.Multer.File)
    {
        await this.service.add_music(music,data,req)
        return {url: '/'}
    }
}
