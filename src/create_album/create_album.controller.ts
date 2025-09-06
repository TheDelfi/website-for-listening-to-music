import { Body, Controller, Get, Post, Render, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { CreateAlbumService } from './create_album.service';
import { check_login } from '../add_music/add_music.guard';
import { DTO_albumCreate } from '../../DTO_global/DTO_album.create';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';

@Controller('calbum')
export class CreateAlbumController {
    constructor(private readonly service:CreateAlbumService){}

    @Get()
    @UseGuards(check_login)
    @Render('create_album')
    Get_create_album(){}

    @Post()
    @UseInterceptors(FileInterceptor('createAlbum_avatar'))
    Post_create_album(@Body() data:DTO_albumCreate,@Req() req: Request,@UploadedFile() album_avatar?: Express.Multer.File){
        this.service.createAlbum(data,req,album_avatar)
    }
}
