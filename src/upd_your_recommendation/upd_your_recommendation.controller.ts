import { Body, Controller, Post, Req } from '@nestjs/common';
import { AddSongYouListenedToService } from './upd_your_recommendation.service';
import { Request } from 'express';

@Controller('upd_your_recommendation')
export class AddSongYouListenedToController {
    constructor(private readonly service:AddSongYouListenedToService){}

    @Post('add_new_song')
    add_new_song(@Body() body:any,@Req() req:Request){
        this.service.add_new_listened_song(body.music,req)
        this.service.add_new_listened_executor(body.music,req)
    }

    @Post('add_new_playlist')
    async add_new_playlist(@Body() body:any,@Req() req:Request){
        const res = await this.service.add_new_listened_playlist(body.playlist,req)
    }

    @Post('add_new_album')
    async add_new_album(@Body() body:any,@Req() req:Request){
        const res = await this.service.add_new_listened_album(body.playlist,req)
    }
}
