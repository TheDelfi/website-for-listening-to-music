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
import { Table_for_recommendation } from '../../DB_Tables/Table_for_recomendation';
import { Table_for_recommendation_playlist } from '../../DB_Tables/Table_for_recommendation_playlist';
import { Table_for_recommendation_album } from '../../DB_Tables/Table_for_recommendation_album';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';



@Injectable()
export class CreateRecommendationService {
    constructor(
        @InjectRepository(Table_user_favorite_executors)
        private TExecutor: Repository<Table_user_favorite_executors>,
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
        @InjectRepository(Table_for_recommendation)
        private TRec: Repository<Table_for_recommendation>,
        @InjectRepository(Table_for_recommendation_playlist)
        private TRec2: Repository<Table_for_recommendation_playlist>,
        @InjectRepository(Table_for_recommendation_album)
        private TAlb2: Repository<Table_for_recommendation_album>,
    ){}

    // вначале ищу свои песни, если они есть(если нет возвращаю 10 популярных)
    //ищу других юзеров(через дистинкт сделал чтобы один юзер более 1 раза не записывался в массив)
    // по условию, что они слушали песню из списка, которую слушал и я (вывожу десятерых самых свежих юзеров)
    // потом ищу самые часто написанные имена песен среди тех юзеров и сортирую их по количеству от наиб к наим, а потом от самой
    // новой до самой старой записи


    async create_unique_recommendation(req:Request){

        const user_name = req.cookies['username']

        
        const your_music = await this.TRec.createQueryBuilder('tr')
        .select('tr.music_id')
        .where('tr.user_name = :user_name', { user_name, })
        .orderBy('tr.updated_at','DESC')
        .limit(10)
        .getMany()

        if(!your_music || your_music.length == 0){
            return undefined
        }



        let musIds:any[] = your_music.map((this_obj)=>{
            return this_obj.music_id
        })


        const search_other_user = await this.TRec.createQueryBuilder('tr')
        .select('tr.user_id', 'user_id')
        .distinctOn(['tr.user_id'])  // Указываем поле для уникальности
        .where('tr.user_name != :user_name AND tr.music_id IN (:...musIds)', { 
            user_name, 
            musIds 
        })
        .orderBy('tr.user_id')  // Обязательный ORDER BY для DISTINCT ON
        .addOrderBy('tr.updated_at', 'DESC')  // Дополнительная сортировка
        .limit(10)
        .getRawMany();



        let all_other_users:any[] = search_other_user.map((this_obj)=>{
            return this_obj.user_id
        })

        if(all_other_users.length == 0){return}
        let your_rec

        

        
        your_rec = await this.TRec.createQueryBuilder('tr')
        .select('tr.music_name')
        .addSelect('COUNT(tr.music_name)', 'count')
        .addSelect('MAX(tr.updated_at)', 'latest_update')
        .where('tr.user_id in (:...all_other_users)', { all_other_users })
        .andWhere('tr.music_id NOT IN (:...musIds)', { musIds })
        .groupBy('tr.music_name')
        .orderBy('count','DESC')
        .addOrderBy('latest_update','DESC')
        .limit(10)
        .getRawMany()


        

        if(your_rec.length !== 0){
        let music_names:any[] = your_rec.map((this_obj)=>{
            return this_obj.tr_music_name
        })


        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name IN (:...names)', { names: music_names })
        .orderBy('tablemusic.auditions','DESC')
        .limit(10)
        .getMany()


        return result}
        else{
            return undefined
        }


    }



    async popular_music_recommendation(){
        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .orderBy('tablemusic.auditions','DESC')
        .addOrderBy('tablemusic.id','DESC')
        .limit(10)
        .getMany()
        return result
    }



    async recently_listened_to(req:Request){
        const your_name = req.cookies['username']
        if(!your_name){return}

        const mus_list = await this.TRec.createQueryBuilder('tr')
        .select('tr.music_id')
        .where('tr.user_name = :your_name',{ your_name, })
        .orderBy('tr.updated_at','DESC')
        .limit(10)
        .getMany()
        if(mus_list.length == 0){
            return
        }

        const mus_array: any[] = mus_list.map(item=>item.music_id)

        const result = await this.TMusic.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.music_avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.id in (:...mus_array)',{mus_array,})
        .limit(10)
        .getMany()

        const sortedResult = mus_array.map(musicId => 
            result.find(item => item.id === musicId)
          ).filter(Boolean);


        return sortedResult
    }



    async create_unique_recommendation_playlist(req:Request){
        const user_name = req.cookies['username']
    
            
        const your_playlist = await this.TRec2.createQueryBuilder('tr')
        .select('tr.playlist_id')
        .where('tr.user_name = :user_name', { user_name, })
        .orderBy('tr.updated_at','DESC')
        .limit(10)
        .getMany()

        if(!your_playlist || your_playlist.length == 0){
            return
        }



        let plstIds:any[] = your_playlist.map((this_obj)=>{
            return this_obj.playlist_id
        })


        const search_other_user = await this.TRec2.createQueryBuilder('tr')
        .select('tr.user_id', 'user_id')
        .distinctOn(['tr.user_id'])  // Указываем поле для уникальности
        .where('tr.user_name != :user_name AND tr.playlist_id IN (:...plstIds)', { 
            user_name, 
            plstIds 
        })
        .orderBy('tr.user_id')  // Обязательный ORDER BY для DISTINCT ON
        .addOrderBy('tr.updated_at', 'DESC')  // Дополнительная сортировка
        .limit(10)
        .getRawMany();



        let all_other_users:any[] = search_other_user.map((this_obj)=>{
            return this_obj.user_id
        })

        if(all_other_users.length == 0){return}



        const your_rec = await this.TRec2.createQueryBuilder('tr')
        .select('tr.playlist_name')
        .addSelect('COUNT(tr.playlist_name)', 'count')
        .addSelect('MAX(tr.updated_at)', 'latest_update')
        .where('tr.user_id in (:...all_other_users)', { all_other_users })
        .andWhere('tr.playlist_id NOT IN (:...plstIds)', { plstIds })
        .groupBy('tr.playlist_name')
        .orderBy('count','DESC')
        .addOrderBy('latest_update','DESC')
        .limit(10)
        .getRawMany()

        if(your_rec.length == 0){
            return undefined
        }

        let playlist_names:any[] = your_rec.map((this_obj)=>{
            return this_obj.tr_playlist_name
        })


        const result = await this.TPlaylist.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name IN (:...names)', { names: playlist_names })
        .orderBy('tablemusic.id','DESC')
        .limit(10)
        .getMany()


        return result
    }



    async create_unique_recommendation_album(req:Request){
        const user_name = req.cookies['username']
    
            
        const your_album = await this.TAlb2.createQueryBuilder('tr')
        .select('tr.album_id')
        .where('tr.user_name = :user_name', { user_name, })
        .orderBy('tr.updated_at','DESC')
        .limit(10)
        .getMany()

        if(!your_album || your_album.length == 0){
            return
        }



        let AlbIds:any[] = your_album.map((this_obj)=>{
            return this_obj.album_id
        })


        const search_other_user = await this.TAlb2.createQueryBuilder('tr')
        .select('tr.user_id', 'user_id')
        .distinctOn(['tr.user_id'])  // Указываем поле для уникальности
        .where('tr.user_name != :user_name AND tr.album_id IN (:...AlbIds)', { 
            user_name, 
            AlbIds,
        })
        .orderBy('tr.user_id')  // Обязательный ORDER BY для DISTINCT ON
        .addOrderBy('tr.updated_at', 'DESC')  // Дополнительная сортировка
        .limit(10)
        .getRawMany();



        let all_other_users:any[] = search_other_user.map((this_obj)=>{
            return this_obj.user_id
        })

        if(all_other_users.length == 0){return}

        const your_rec = await this.TAlb2.createQueryBuilder('tr')
        .select('tr.album_name')
        .addSelect('COUNT(tr.album_name)', 'count')
        .addSelect('MAX(tr.updated_at)', 'latest_update')
        .where('tr.user_id in (:...all_other_users)', { all_other_users })
        .andWhere('tr.album_id NOT IN (:...AlbIds)', { AlbIds })
        .groupBy('tr.album_name')
        .orderBy('count','DESC')
        .addOrderBy('latest_update','DESC')
        .limit(10)
        .getRawMany()

        if(your_rec.length == 0){
            return undefined
        }

        let album_names:any[] = your_rec.map((this_obj)=>{
            return this_obj.tr_album_name
        })


        const result = await this.TAlbum.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.avatar','tablemusic.user_name','tablemusic.id'])
        .where('tablemusic.name IN (:...names)', { names: album_names })
        .orderBy('tablemusic.id','DESC')
        .limit(10)
        .getMany()


        return result
    }



// ДОДЕЛАТЬ
    async create_recommendation_executor(req:Request){

        const user_name = req.cookies['username']
        const user = await this.TUser.findOne({
            select:['id'],
            where:{
                name:user_name
            }
        })
        
        const your_executors = await this.TExecutor.createQueryBuilder('tr')
        .select('tr.executor_id')
        .where('tr.user_id = :user_id', { user_id:user?.id })
        .orderBy('tr.updated_at','DESC')
        .limit(10)
        .getMany()

        if(!your_executors || your_executors.length == 0){
            console.log('баг')
        }



        let ExecutorIds:any[] = your_executors.map((this_obj)=>{
            return this_obj.executor_id
        })


        const search_other_user = await this.TExecutor.createQueryBuilder('tr')
        .select('tr.user_id', 'user_id')
        .distinctOn(['tr.user_id'])  // Указываем поле для уникальности
        .where('tr.user_id != :user_id AND tr.executor_id IN (:...ExecutorIds)', { 
            user_id:user?.id, 
            ExecutorIds
        })
        .orderBy('tr.user_id')  // Обязательный ORDER BY для DISTINCT ON
        .addOrderBy('tr.updated_at', 'DESC')  // Дополнительная сортировка
        .limit(10)
        .getRawMany();



        let all_other_users:any[] = search_other_user.map((this_obj)=>{
            return this_obj.user_id
        })

        if(all_other_users.length == 0){return}



        const your_rec = await this.TExecutor.createQueryBuilder('tr')
        .select('tr.executor_id')
        .addSelect('COUNT(tr.executor_id)', 'count')
        .addSelect('MAX(tr.updated_at)', 'latest_update')
        .where('tr.user_id in (:...all_other_users)', { all_other_users })
        .andWhere('tr.executor_id NOT IN (:...ExecutorIds)', { ExecutorIds })
        .groupBy('tr.executor_id')
        .orderBy('count','DESC')
        .addOrderBy('latest_update','DESC')
        .limit(10)
        .getRawMany()

        if(your_rec.length == 0){
            return undefined
        }
        
        let executor_ids:any[] = your_rec.map((this_obj)=>{
            return this_obj.tr_executor_id
        })


        const result = await this.TUser.createQueryBuilder('tablemusic')
        .select(['tablemusic.name','tablemusic.avatar','tablemusic.id'])
        .where('tablemusic.id IN (:...names)', { names: executor_ids })
        .orderBy('tablemusic.name','ASC')
        .limit(10)
        .getMany()
        

        return result


    }

    async recently_listened_to_albums(req:Request){
        const albums_id = await this.TAlb2.createQueryBuilder('ta')
        .select('ta.album_id')
        .where('user_name = :name',{name:req.cookies['username']})
        .orderBy('ta.updated_at','DESC')
        .limit(10)
        .getMany()

        if(albums_id.length == 0){return undefined}

        const album_id_array = albums_id.map(obj=>obj.album_id)
        
        const result = await this.TAlbum.createQueryBuilder('ta')
        .select(['ta.name','ta.id','ta.avatar','ta.user_name'])
        .where('ta.id IN (:...album_id_array)',{album_id_array})
        .getMany()

        const sortedResult = album_id_array.map(ExecutorId => 
            result.find(item => item.id === ExecutorId)
          ).filter(Boolean);
        
        return sortedResult
    }



    async recently_listened_to_playlists(req:Request){
        const playlists_id = await this.TRec2.createQueryBuilder('ta')
        .select('ta.playlist_id')
        .where('user_name = :name',{name:req.cookies['username']})
        .orderBy('ta.updated_at','DESC')
        .limit(10)
        .getMany()

        if(playlists_id.length == 0){return undefined}

        const playlist_id_array = playlists_id.map(obj=>obj.playlist_id)
        
        const result = await this.TPlaylist.createQueryBuilder('ta')
        .select(['ta.name','ta.id','ta.avatar','ta.user_name'])
        .where('ta.id IN (:...playlist_id_array)',{playlist_id_array})
        .getMany()

        const sortedResult = playlist_id_array.map(ExecutorId => 
            result.find(item => item.id === ExecutorId)
          ).filter(Boolean);
        
        return sortedResult
    }
}
