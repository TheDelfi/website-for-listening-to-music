import { Body, Controller, Get, Param, Post, Query, Redirect, Render, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { MainService } from './main.service';
import { DTO_main_selectAlbum } from '../../DTO_global/DTO_main.selectAlbum';
import { Request } from 'express';
import { CreateRecommendationService } from '../create_recommendation/create_recommendation.service';
import { AuthGuard } from '@nestjs/passport';
import { url } from 'inspector';
import { FileInterceptor } from '@nestjs/platform-express';


@Controller()
export class MainController {
    constructor(
        private readonly service:MainService,
        private readonly service_recommendation:CreateRecommendationService
    ){}

    @Get('/')
    @Render('main')
    async main_page(@Req() req:Request,){
        
        const recommendation = await this.service_recommendation.create_unique_recommendation(req)
        const res = await this.service.get_music(req)
        const popular_recommendation = await this.service_recommendation.popular_music_recommendation()
        const recently_listened_to = await this.service_recommendation.recently_listened_to(req) 
        const recommendation_playlist = await this.service_recommendation.create_unique_recommendation_playlist(req)
        const recommendation_album = await this.service_recommendation.create_unique_recommendation_album(req)
        const recommendation_executor = await this.service_recommendation.create_recommendation_executor(req)
        const add_profile_albums = await this.service.get_all_profile_add_album(req)
        const add_profile_playlists = await this.service.get_all_profile_add_playlist(req)
        const user_data = await this.service.user_data(req)
        const recently_listened_to_albums = await this.service_recommendation.recently_listened_to_albums(req)
        const recently_listened_to_playlists = await this.service_recommendation.recently_listened_to_playlists(req)
        return {
            all_playlist:res[0],
            all_albums_user:res[1],
            recommendation:recommendation,
            popular_recommendation:popular_recommendation,
            recently_listened_to:recently_listened_to,
            recommendation_playlist,
            add_profile_playlists,
            add_profile_albums,
            user_data,
            recommendation_album,
            recently_listened_to_albums,
            recently_listened_to_playlists,
            recommendation_executor,
    }
}

    @Post('/select_album')
    async give_selected_album(@Body() body:any) {
        const result = await this.service.all_music_album(body.name)
        return {music:result}
    }


    @Post('/play_current_music')
    async current_music_data(@Body() body:any) {
    }


    @Post('/next_music')
    async next_music_data(@Body() body:any) {
        const result = await this.service.next_music(body.music,body.album,body.album_or_playlist)
        return result
    }


    @Post('/previous_music')
    async previous_music_data(@Body() body:any) {
        const result = await this.service.previous_music(body.music,body.album,body.album_or_playlist)
        return result
    }


    @Post('/select_playlist')
    async give_selected_playlist(@Body() body:any) {
        const result = await this.service.all_music_playlist(body)
        return {music:result}
    }

    @Post('/get_all_your_playlists')
    async get_all_your_playlists(@Body() body:any,@Req() req:Request){
        const result = await this.service.get_your_playlists(body,req)
        console.log(result)
        return result
    }

    @Post('/add_music_at_playlist')
    async add_music(@Body() body:any,@Req() req:Request){
        const result = await this.service.add_music_at_playlist(body,req)
        return result
    }


    @Post('/add_playlist_show')
    async add_playlist_show(@Body() body:any,@Req() req:Request){
        const result = await this.service.add_playlist_on_left_container(body,req)
        return result
    }

    @Post('/add_album_show')
    async add_album_show(@Body() body:any,@Req() req:Request){
        const result = await this.service.add_album_on_left_container(body,req)
        return result
    }


    @Get('no_auth_page')
    @Render('no_auth_page')
    async googleAuth() {
      return
    }


    @Post('change_role')
    change_role(@Req() req:Request){
        this.service.change_UserRole(req)
    }

    @Get('user_role')
    async user_role(@Req() req:Request){
        const res = await this.service.user_role(req)
        return res
    }

    @Post('get_executor_data')
    async get_executor_data(@Body() body:any){
        const res = await this.service.executor_data(body)
        return res
    }

    @Post('delete_album_from_left_container')
    async delete_album(@Body() body:{album_id:number,remove_type:string}, @Req() req:Request){

        this.service.delete_from_left_container_album(body,req)
    }


    @Post('/search_request')
    async search_value(@Query('value') value:any){
        
        const music_search_result = await this.service.main_search_music(value)
        const playlist_search_result = await this.service.main_search_playlist(value)
        const executor_search_result = await this.service.main_search_executor(value)
        const album_search_result = await this.service.main_search_album(value)
        
        
        return {
            music_search_result,
            playlist_search_result,
            executor_search_result,
            album_search_result,
        }
    }


    @Post('change_avatar')
    @UseInterceptors(FileInterceptor("change_avatar"))
    change_avatar_controller(@UploadedFile() file: Express.Multer.File,@Req() req:Request){
        this.service.change_avatar(file,req)
    }



}
