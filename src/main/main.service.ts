import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Repository } from 'typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { DTO_main_selectAlbum } from '../../DTO_global/DTO_main.selectAlbum';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';
import { Request } from 'express';
import { Table_playlist_and_music } from '../../DB_Tables/Table_Playlist.music';
import { Table_add_playlist } from '../../DB_Tables/Table_add_playlist';
import { UserRoles } from '../../roles';
import { Table_add_album } from '../../DB_Tables/Table_add_album';
import * as fs from 'fs';
import * as path from 'path'
import { firstValueFrom } from 'rxjs';



@Injectable()
export class MainService {
    constructor(
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
        @InjectRepository(TableMusic)
        private TMusic: Repository<TableMusic>,
        @InjectRepository(TableAlbum)
        private TAlbum: Repository<TableAlbum>,
        @InjectRepository(Table_Playlist)
        private TPlaylist: Repository<Table_Playlist>,
        @InjectRepository(Table_playlist_and_music)
        private TPlaylist_2: Repository<Table_playlist_and_music>,
        @InjectRepository(Table_add_playlist)
        private TAddPlaylist: Repository<Table_add_playlist>,
        @InjectRepository(Table_add_album)
        private TAddAlbum: Repository<Table_add_album>,
       
    ){}

    async get_music(req:Request){
        
        const user_name = req.cookies['username']
    
        const all_albums_user = await this.TAlbum.createQueryBuilder('tablealbum')
        .select(['tablealbum.name','tablealbum.user_name','tablealbum.avatar','tablealbum.id'])
        .where('tablealbum.user_name = :user_name',{ user_name, })
        .getMany() || []


        const all_playlist = await this.TPlaylist.createQueryBuilder('table_playlist')
        .select(['table_playlist.name','table_playlist.user_name','table_playlist.id','table_playlist.avatar'])
        .where('table_playlist.user_name = :user_name', { user_name, })
        .getMany() || []

        return [all_playlist,all_albums_user]
    }

    async all_music_album(album){
        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name_album = :album',{album,})
        .orderBy('tablemusic.id','ASC')
        .getMany()
        return result
    }






    async next_music(music,album,album_or_playlist){

        
        const current_music = await this.TMusic.findOne({
            where: {name:music}
        }) || {id:1}
        const currentID = current_music.id
        
        
        

        
        if(album_or_playlist == 'playlist'){
            
            const id_record = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
            .select('tableplaylistandmusic.id')
            .where('tableplaylistandmusic.id_playlist = :album AND tableplaylistandmusic.id_music = :currentID',{album,currentID})
            .getOne() || {id:0}


            const result_playlist = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
            .select('tableplaylistandmusic.id_music')
            .where('tableplaylistandmusic.id_playlist = :album AND tableplaylistandmusic.id > :id_record',{album,id_record:id_record.id})
            .orderBy('tableplaylistandmusic.id','ASC')
            .limit(1)
            .getOne()

            if(!result_playlist){
                const new_result_playlist = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
                .select('tableplaylistandmusic.id_music')
                .where('tableplaylistandmusic.id_playlist = :album',{album})
                .orderBy('tableplaylistandmusic.id','ASC')
                .limit(1)
                .getOne()

                const next_music = this.TMusic.findOne({
                    where:{id: new_result_playlist?.id_music}
                })
                return next_music

            }
            const next_music = this.TMusic.findOne({
                where:{id: result_playlist?.id_music}
            })
            return next_music

        }


        else if(album_or_playlist == 'album'){

        const name_album = await this.TAlbum.findOne({
            where:{
                id:album
            }
        }) || {name:undefined}


        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name_album = :name_album AND tablemusic.id > :currentID', {name_album:name_album.name,currentID})
        .orderBy('tablemusic.id','ASC')
        .limit(1)
        .getOne()


        const next_music = this.TMusic.findOne({
            where:{id: result?.id}
        })

        if(!result){
        const new_result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name_album = :name_album', {name_album:name_album.name})
        .orderBy('tablemusic.id','ASC')
        .limit(1)
        .getOne()

        const next_music = this.TMusic.findOne({
            where:{id: new_result?.id}
        })
        return next_music
        }

        return next_music}
        
        else if(album_or_playlist == 'executor'){
            
            const user = await this.TUser.findOne({
                select:['name'],
                where:{id:album}
            })

            const current_music = await this.TMusic.findOne({
                select:['id','auditions'],
                where:{name:music}
            })

            const all_music = await this.TMusic.createQueryBuilder('m')
            .select('m.id')
            .where('m.user_name = :username',{
                username:user?.name,
            })
            .orderBy('m.id','DESC')
            .limit(10)
            .getMany()

            const all_music_array = all_music.map(item=>item.id)
            
            
            const next_music = await this.TMusic.createQueryBuilder('m')
            .select(['m.id','m.name','m.user_name','m.music_avatar','m.name_album'])
            .where('m.user_name = :username AND m.id < :aud AND m.id IN (:...all_music_array)',{
                username:user?.name,
                aud:current_music?.id,
                all_music_array
            })
            .orderBy('m.id','DESC')
            .getOne()
            
            if(!next_music){
                const res = await this.TMusic.createQueryBuilder('m')
                .select(['m.id','m.name','m.user_name','m.music_avatar','m.name_album'])
                .where('m.user_name = :username',{username:user?.name})
                .orderBy('m.id','DESC')
                .getOne()
                return res
            }
            return next_music
        }
    }



    async previous_music(music,album,album_or_playlist){
        const current_music = await this.TMusic.findOne({
            where: {name:music}
        }) || {id:1}
        const currentID = current_music.id 



        if(album_or_playlist == 'playlist'){
            const id_record = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
            .select('tableplaylistandmusic.id')
            .where('tableplaylistandmusic.id_playlist = :album AND tableplaylistandmusic.id_music = :currentID',{album,currentID})
            .getOne() || {id:0}


            const result_playlist = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
            .select('tableplaylistandmusic.id_music')
            .where('tableplaylistandmusic.id_playlist = :album AND tableplaylistandmusic.id < :id_record',{album,id_record:id_record.id})
            .orderBy('tableplaylistandmusic.id','DESC')
            .limit(1)
            .getOne()
            
            if(!result_playlist){
                const new_result_playlist = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
                .select('tableplaylistandmusic.id_music')
                .where('tableplaylistandmusic.id_playlist = :album',{album})
                .orderBy('tableplaylistandmusic.id','DESC')
                .limit(1)
                .getOne()

                const next_music = this.TMusic.findOne({
                    where:{id: new_result_playlist?.id_music}
                })
                return next_music

            }
            const next_music = this.TMusic.findOne({
                where:{id: result_playlist?.id_music}
            })
            return next_music

        }


        
        else if(album_or_playlist == 'album'){
        
        const name_album = await this.TAlbum.findOne({
            where:{
                id:album
            }
        }) || {name:undefined}

        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name_album = :album AND tablemusic.id < :currentID', {album:name_album.name,currentID,})
        .orderBy('tablemusic.id','DESC')
        .limit(1)
        .getOne()

        
        const next_music = this.TMusic.findOne({
            where:{id: result?.id}
        })

        if(!result){
            const new_result = await this.TMusic.createQueryBuilder('tablemusic')
            .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
            .where('tablemusic.name_album = :album', {album:name_album.name})
            .orderBy('tablemusic.id','DESC')
            .limit(1)
            .getOne()

            const next_music = this.TMusic.findOne({
                where:{id: new_result?.id}
            })

            return next_music
        }

        return next_music
        }


        else if(album_or_playlist == 'executor'){
            
            const user = await this.TUser.findOne({
                select:['name'],
                where:{id:album}
            })

            const current_music = await this.TMusic.findOne({
                select:['id','auditions'],
                where:{name:music}
            })

            const all_music = await this.TMusic.createQueryBuilder('m')
            .select('m.id')
            .where('m.user_name = :username',{
                username:user?.name,
            })
            .orderBy('m.id','DESC')
            .limit(10)
            .getMany()

            const all_music_array = all_music.map(item=>item.id)
            
            const next_music = await this.TMusic.createQueryBuilder('m')
            .select(['m.id','m.name','m.user_name','m.music_avatar','m.name_album'])
            .where('m.user_name = :username AND m.id > :aud AND m.id IN (:...all_music_array)',{
                username:user?.name,
                aud:current_music?.id,
                all_music_array
            })
            .orderBy('m.id','ASC')
            .getOne()
            
            if(!next_music){
                const res = await this.TMusic.createQueryBuilder('m')
                .select(['m.id','m.name','m.user_name','m.music_avatar','m.name_album'])
                .where('m.user_name = :username AND m.id IN (:...all_music_array)',{username:user?.name,all_music_array})
                .orderBy('m.id','ASC')
                .getOne()
                return res
            }
            return next_music
        }
    }

    async all_music_playlist(body:any){
        const current_playlist_id = body.id


        const result_playlist = await this.TPlaylist_2.createQueryBuilder('tableplaylistandmusic')
        .select(['tableplaylistandmusic.id_music','tableplaylistandmusic.id'])
        .where('tableplaylistandmusic.id_playlist = :pl',{pl:current_playlist_id})
        .orderBy('tableplaylistandmusic.id','ASC')
        .getMany()


        

        if(result_playlist.length == 0){
            return []
        }


        let all_id_music:number[] = []

        for (let i of result_playlist){
            all_id_music.push(i.id_music)
        }



        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select([
            'tablemusic.id',
            'tablemusic.name',
            'tablemusic.music_avatar',
            'tablemusic.user_name',
            'tablemusic.name_album',])
        .where('tablemusic.id IN (:...ids)', { ids: all_id_music })
        .orderBy(`array_position(ARRAY[${all_id_music.join(',')}]::integer[], "tablemusic"."id")`)
        .getMany();


        return result
    }

    async get_your_playlists(body:any,req:Request){
        const user_name = req.cookies['username']
        const all_playlist = await this.TPlaylist.createQueryBuilder('table_playlist')
        .select(['table_playlist.name','table_playlist.user_name','table_playlist.id','table_playlist.avatar'])
        .where('table_playlist.user_name = :user_name', { user_name, })
        .getMany() || []
        if(all_playlist.length > 0){
            return all_playlist
        }
        return [{status:0}]
    }

    async add_music_at_playlist(body:any,req:Request){

        const check_if_arleady_data = await this.TPlaylist_2.findOne({
            where:{
                id_music:body.music_id,
                id_playlist:body.playlist_id
            }
        })

        if(check_if_arleady_data){return}

        const new_mus_playlist = this.TPlaylist_2.create({
            id_music:body.music_id,
            id_playlist:body.playlist_id
        })

        this.TPlaylist_2.save(new_mus_playlist)
    }

    async add_playlist_on_left_container(body:any,req:Request){
        const user = await this.TUser.findOne({
            where:{
                name:req.cookies['username']
            }
        })

        const check_if_arleady_data = await this.TAddPlaylist.findOne({
            where:{
                user_id:user?.id,
                playlist_id:body.id
            }
        })

        if(check_if_arleady_data){return}

        const new_data = this.TAddPlaylist.create({
            playlist_id:body.id,
            user_id:user?.id
        })
        this.TAddPlaylist.save(new_data)
    }


    async add_album_on_left_container(body:any,req:Request){
        const user = await this.TUser.findOne({
            where:{
                name:req.cookies['username']
            }
        })

        const check_if_arleady_data = await this.TAddAlbum.findOne({
            where:{
                user_id:user?.id,
                album_id:body.id
            }
        })

        if(check_if_arleady_data){return}

        const new_data = this.TAddAlbum.create({
            album_id:body.id,
            user_id:user?.id
        })
        this.TAddAlbum.save(new_data)
    }




    async get_all_profile_add_playlist(req:Request){
        const user_name = req.cookies['username']

        const user = await this.TUser.findOne({
            where:{
                name:user_name,
            }
        })

        const playlists_id_list = await this.TAddPlaylist.createQueryBuilder('tpl')
        .select('tpl.playlist_id')
        .where('tpl.user_id = :user_id',{user_id:user?.id})
        .orderBy('tpl.id','DESC')
        .limit(10)
        .getMany()

        if(!playlists_id_list || playlists_id_list.length == 0){return}


        const array_ids = playlists_id_list.map(item=>item.playlist_id)


        const result = await this.TPlaylist.createQueryBuilder('tp')
        .select('tp')
        .where('tp.id IN (:...array_ids)',{ array_ids,})
        .getMany()

        return result
    }



    async get_all_profile_add_album(req:Request){
        const user_name = req.cookies['username']

        const user = await this.TUser.findOne({
            where:{
                name:user_name,
            }
        })

        const albums_id_list = await this.TAddAlbum.createQueryBuilder('tpl')
        .select('tpl.album_id')
        .where('tpl.user_id = :user_id',{user_id:user?.id})
        .orderBy('tpl.id','DESC')
        .limit(10)
        .getMany()

        if(!albums_id_list || albums_id_list.length == 0){return}


        const array_ids = albums_id_list.map(item=>item.album_id)


        const result = await this.TAlbum.createQueryBuilder('tp')
        .select('tp')
        .where('tp.id IN (:...array_ids)',{ array_ids,})
        .getMany()

        return result
    }



    async change_UserRole(req:Request){
        const username = req.cookies['username']
        const all_data = await this.TUser.findOne({
            select:['role'],
            where:{
                name:username
            }
        })

        if(all_data?.role == UserRoles.executor || all_data?.role == UserRoles.admin){
            return 
        }

        this.TUser.createQueryBuilder()
        .update()
        .set({
            role:UserRoles.executor
        })
        .where('name = :username',{username})
        .execute()
    }

    async user_role(req:Request){
        const username = req.cookies['username']
        
        const user_role = await this.TUser.findOne({
            select:['role'],
            where:{
                name:username
            }
        })

        if(user_role?.role == UserRoles.member){
            return {status:true}
        }
        else{
            return {status:false}
        }
    }

    async user_data(req:Request){
        const res = await this.TUser.findOne({
            select:['name','avatar','role','id'],
            where:{
                name:req.cookies['username']
            }
        })

        let rus_role
        
        
        if(res?.role == UserRoles.member){
            rus_role = 'Пользователь'
        }
        else if(res?.role == UserRoles.executor){
            rus_role = 'Исполнитель'
        }
        else if(res?.role == UserRoles.admin){
            rus_role = 'Админ'
        }
        

        if(res){
            res.role = rus_role
        }
        
        return res
    }

    async executor_data(id:any){
        
        const user = await this.TUser.findOne({
            select:['name','avatar','id'],
            where:{
                id:Number(id.id),
            }
        })


        const all_executor_musics = await this.TMusic.createQueryBuilder('m')
        .select(['m.id','m.name','m.user_name','m.music_avatar','m.name_album'])
        .where('m.user_name = :username',{username:user?.name})
        .orderBy('m.id','DESC')
        .limit(10)
        .getMany()
        

        const all_executor_albums = await this.TAlbum.createQueryBuilder('a')
        .select(['a.id','a.name','a.user_name','a.avatar'])
        .where('a.user_name = :username',{username:user?.name})
        .orderBy('a.id','ASC')
        .getMany()

        

        return {
            music:all_executor_musics,
            album:all_executor_albums,
            user:user,
        }
    }


    async delete_from_left_container_album(info_object:any,req:Request){
        const user = await this.TUser.findOne({
            select: ['id'],
            where:{
                name: req.cookies['username']
            }
        })
        
        if(info_object.remove_type == 'playlist'){
            this.TAddPlaylist.delete({
                user_id:user?.id,
                playlist_id:info_object.album_id
            })
        }
        else if(info_object.remove_type == 'album'){
            this.TAddAlbum.delete({
                user_id:user?.id,
                album_id:info_object.album_id
            })
        }

    }



    async main_search_music(value:string){
        const start = Date.now()
        
        const music_search = await this.TMusic.createQueryBuilder('tablemusic')
        .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.music_avatar, tablemusic.user_name')
        .where('(SIMILARITY(tablemusic.name, :name) > 0.2 OR SIMILARITY(tablemusic.user_name, :name) > 0.2) OR tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name ',
            {name: `${value}%`})
        .orderBy('tablemusic.id')
        .addOrderBy('tablemusic.auditions','DESC')
        .limit(30)
        .getRawMany()

        let new_value =  value.length > 1 ? value.slice(0,-1) : value
        
        while(music_search.length < 10){
            let arleady_ids_music = music_search.map(obj=>obj.id)
            
            if(arleady_ids_music.length == 0){
                arleady_ids_music = [0]
            }
            

            const new_music_search = await this.TMusic.createQueryBuilder('tablemusic')
            .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.music_avatar, tablemusic.user_name')
            .where('(tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name)',
                {name: `%${new_value}%`})
            .andWhere('tablemusic.id NOT IN (:...arleady_ids_music)', {arleady_ids_music: arleady_ids_music.map(id => Number(id))})
            .orderBy('tablemusic.id')
            .addOrderBy('tablemusic.auditions','DESC')
            .limit(30)
            .getRawMany()
            
            for(let i of new_music_search){
                
                music_search.push(i)
            }

            if(music_search.length >= 10){
                break
            }

            
            if(new_value.length > 1){
                new_value = new_value.slice(0,-1)
            }

            else{
                break
            }
        }
        

        return music_search
    }




//доделать
    async main_search_playlist(value: string) {
        const playlist_search = await this.TPlaylist.createQueryBuilder('tablemusic')
        .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar, tablemusic.user_name')
        .where('(SIMILARITY(tablemusic.name, :name) > 0.2 OR SIMILARITY(tablemusic.user_name, :name) > 0.2) OR tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name ',
            {name: `${value}%`})
        .orderBy('tablemusic.id')
        .addOrderBy('tablemusic.name','ASC')
        .limit(30)
        .getRawMany()


        let new_value =  value.length > 1 ? value.slice(0,-1) : value
        
        while(playlist_search.length < 10){
            let arleady_ids_playlist = playlist_search.map(obj=>obj.id)
            
            if(arleady_ids_playlist.length == 0){
                arleady_ids_playlist = [0]
            }
            

            const new_playlist_search = await this.TPlaylist.createQueryBuilder('tablemusic')
            .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar, tablemusic.user_name')
            .where('(tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name)',
                {name: `%${new_value}%`})
            .andWhere('tablemusic.id NOT IN (:...arleady_ids_playlist)', {arleady_ids_playlist: arleady_ids_playlist.map(id => Number(id))})
            .orderBy('tablemusic.id')
            .addOrderBy('tablemusic.name','ASC')
            .limit(30)
            .getRawMany()
            
            for(let i of new_playlist_search){
                
                playlist_search.push(i)
            }

            if(playlist_search.length >= 10){
                break
            }

            
            if(new_value.length > 1){
                new_value = new_value.slice(0,-1)
            }

            else{
                break
            }
        }

        return playlist_search
    }
    



    async main_search_executor(value: string) {


        const executor_search = await this.TUser.createQueryBuilder('tablemusic')
        .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar')
        .where('(SIMILARITY(tablemusic.name, :name) > 0.2) OR tablemusic.name ILIKE :name',
            {name: `${value}%`})
        .andWhere('tablemusic.role = :role',{role:'executor'})
        .orderBy('tablemusic.id')
        .addOrderBy('tablemusic.name','ASC')
        .limit(30)
        .getRawMany()


        let new_value =  value.length > 1 ? value.slice(0,-1) : value
        
        while(executor_search.length < 10){
            let arleady_ids_executor = executor_search.map(obj=>obj.id)
            
            if(arleady_ids_executor.length == 0){
                arleady_ids_executor = [0]
            }

            
            

            const new_executor_search = await this.TUser.createQueryBuilder('tablemusic')
            .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar')
            .where('(tablemusic.name ILIKE :name)',
                {name: `%${new_value}%`})
            .andWhere('tablemusic.role = :role',{role:'executor'})
            .andWhere('tablemusic.id NOT IN (:...arleady_ids_executor)', {arleady_ids_executor: arleady_ids_executor.map(id => Number(id))})
            .orderBy('tablemusic.id')
            .addOrderBy('tablemusic.name','ASC')
            .limit(30)
            .getRawMany()
            
            for(let i of new_executor_search){
                
                executor_search.push(i)
            }

            if(executor_search.length >= 10){
                break
            }

            
            if(new_value.length > 1){
                new_value = new_value.slice(0,-1)
            }

            else{
                break
            }
            
        }

        return executor_search
    }





    async main_search_album(value:string){

        const album_search = await this.TAlbum.createQueryBuilder('tablemusic')
        .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar, tablemusic.user_name')
        .where('(SIMILARITY(tablemusic.name, :name) > 0.2 OR SIMILARITY(tablemusic.user_name, :name) > 0.2) OR tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name ',
            {name: `${value}%`})
        .orderBy('tablemusic.id')
        .addOrderBy('tablemusic.name','ASC')
        .limit(30)
        .getRawMany()
        
        


        let new_value =  value.length > 1 ? value.slice(0,-1) : value
        
        while(album_search.length < 10){
            let arleady_ids_album = album_search.map(obj=>obj.id)
            
            if(arleady_ids_album.length == 0){
                arleady_ids_album = [0]
            }
            

            const new_album_search = await this.TAlbum.createQueryBuilder('tablemusic')
            .select('DISTINCT ON (tablemusic.id) tablemusic.id, tablemusic.name, tablemusic.avatar, tablemusic.user_name')
            .where('(tablemusic.name ILIKE :name OR tablemusic.user_name ILIKE :name)',
                {name: `%${new_value}%`})
            .andWhere('tablemusic.id NOT IN (:...arleady_ids_album)', {arleady_ids_album: arleady_ids_album.map(id => Number(id))})
            .orderBy('tablemusic.id')
            .addOrderBy('tablemusic.name','ASC')
            .limit(30)
            .getRawMany()
            
            for(let i of new_album_search){
                
                album_search.push(i)
            }

            if(album_search.length >= 10){
                break
            }

            
            if(new_value.length > 1){
                new_value = new_value.slice(0,-1)
            }

            else{
                break
            }
        }
        

        return album_search
    }



    async change_avatar(file:Express.Multer.File, req:Request){
        
        if(file.size < 28006393 && (file.mimetype == 'image/jpeg' || file.mimetype == 'image/webp')){
            const username = req.cookies['username']
            console.log('44')
            const user_data = await this.TUser.findOne({
                select: ['id'],
                where:{
                    name:username
                }
            })

            const fileType = path.extname(file.originalname).toLowerCase();
            
            const file_name = `user_photo_${user_data?.id}${fileType}`

            fs.writeFile(path.join(__dirname, '..', '..', '..','static', 'image', 'user_avatars',`${file_name}`),file.buffer,async ()=>{
                this.TUser.createQueryBuilder()
                .update()
                .set({
                    avatar:file_name
                })
                .where('id = :this_id',{this_id: user_data?.id})
                .execute()
            })





        }
    }



}
