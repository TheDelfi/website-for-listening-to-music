import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Table_for_recommendation } from '../../DB_Tables/Table_for_recomendation';
import { Repository, TableUnique } from 'typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { Request } from 'express';
import { TableUser } from '../../DB_Tables/TableUser';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';
import { Table_for_recommendation_playlist } from '../../DB_Tables/Table_for_recommendation_playlist';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { Table_for_recommendation_album } from '../../DB_Tables/Table_for_recommendation_album';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';

@Injectable()
export class AddSongYouListenedToService {
    constructor(
        @InjectRepository(Table_for_recommendation)
        private TRec: Repository<Table_for_recommendation>,
        @InjectRepository(TableMusic)
        private TMusic: Repository<TableMusic>,
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
        @InjectRepository(Table_Playlist)
        private TPlaylist: Repository<Table_Playlist>,
        @InjectRepository(Table_for_recommendation_playlist)
        private TPlaylist_rec: Repository<Table_for_recommendation_playlist>,
        @InjectRepository(TableAlbum)
        private TAlbum: Repository<TableAlbum>,
        @InjectRepository(Table_for_recommendation_album)
        private TAlbum_rec: Repository<Table_for_recommendation_album>,
        @InjectRepository(Table_user_favorite_executors)
        private TExecutor: Repository<Table_user_favorite_executors>,
    ){}

    async add_new_listened_song(name_music,your_name:Request){
        
        const all_data_this_music = await this.TMusic.createQueryBuilder('tm')
        .select(['tm.name','tm.id','tm.user_name','tm.genre','tm.auditions'])
        .where('tm.name = :music',{music:name_music})
        .getOne()


        const new_auditions = Number(all_data_this_music?.auditions) + 1

        this.TMusic.createQueryBuilder()
        .update({
            auditions:new_auditions
        })
        .where('name = :this_name_mus', {this_name_mus:all_data_this_music?.name})
        .execute()

        // get your name cookie
        const this_cookie_name = your_name.cookies['username']

        const this_user_id = await this.TUser.createQueryBuilder('tu')
        .select('tu.id')
        .where('tu.name = :this_user',{ this_user:this_cookie_name, })
        .getOne()

        // check for dont arleady add song
        const checking_for_the_same_music = await this.TRec.createQueryBuilder('tr')
        .select('tr.music_id')
        .where('tr.music_id = :music_id AND tr.user_id = :this_user_id',{ music_id: all_data_this_music?.id,this_user_id:this_user_id?.id, })
        .getOne()


        // add new data or skip
        
        if(checking_for_the_same_music){return}

        // check if musics 10 update - oldest data
        const check_size_data_user = await this.TRec.createQueryBuilder('tr')
        .select('tr.id')
        .where('tr.user_id = :usid',{usid:this_user_id?.id})
        .orderBy('tr.updatedAt','ASC')
        .addOrderBy('tr.id','ASC')
        .getMany()

        

        if(check_size_data_user.length >= 10){
            this.TRec.createQueryBuilder()
            .update()
            .set({
                user_id:this_user_id?.id,
                user_name:this_cookie_name,
                music_id:all_data_this_music?.id,
                music_name:all_data_this_music?.name,
                music_genre:all_data_this_music?.genre,
                author_name:all_data_this_music?.user_name,
            })
            .where('id = :id',{id:check_size_data_user[0]?.id})
            .execute()
        }
        else{
            const new_save = this.TRec.create({
                user_id:this_user_id?.id,
                user_name:this_cookie_name,
                music_id:all_data_this_music?.id,
                music_name:all_data_this_music?.name,
                music_genre:all_data_this_music?.genre,
                author_name:all_data_this_music?.user_name,
            })
            this.TRec.save(new_save)
        }
        
    }

    async add_new_listened_playlist(playlist_id,your_name:Request){

        const this_playlist_data = await this.TPlaylist.findOne({
            where:{
                id:Number(playlist_id)
            }
        })

        const name = your_name.cookies['username']

        const this_user_id = await this.TUser.findOne({
            where:{
                name,
            }
        })


        const check_arleady_upd = await this.TPlaylist_rec.createQueryBuilder('tr')
        .select('tr.id')
        .where('tr.playlist_id = :playlist_id AND tr.user_name = :name',{playlist_id:Number(playlist_id),name})
        .getOne()


        const check_limit_upd = await this.TPlaylist_rec.createQueryBuilder('tr')
        .select('tr.id','tr.updated_at')
        .where('tr.user_name = :name',{ name, })
        .orderBy('tr.updated_at','ASC')
        .getMany()

        if(check_arleady_upd){
            return
        }

        if(check_limit_upd.length >= 10){

            this.TPlaylist_rec.createQueryBuilder()
            .update()
            .set({
                user_id:this_user_id?.id,
                user_name:name,
                playlist_id:this_playlist_data?.id,
                playlist_name:this_playlist_data?.name,
                author_name:this_playlist_data?.user_name,
            })
            .where('id = :id',{id:check_limit_upd[0].id})
            .execute()
            return
        }

        const new_rec = this.TPlaylist_rec.create({
            user_id:this_user_id?.id,
            user_name:name,
            playlist_id:this_playlist_data?.id,
            playlist_name:this_playlist_data?.name,
            author_name:this_playlist_data?.user_name,
        })

        this.TPlaylist_rec.save(new_rec)



    }


    async add_new_listened_album(album_id,your_name:Request){

        const this_album_data = await this.TAlbum.findOne({
            where:{
                id:Number(album_id)
            }
        })

        const name = your_name.cookies['username']

        const this_user_id = await this.TUser.findOne({
            where:{
                name,
            }
        })


        const check_arleady_upd = await this.TAlbum_rec.createQueryBuilder('tr')
        .select('tr.id')
        .where('tr.album_id = :album_id AND tr.user_name = :name',{album_id:Number(album_id),name})
        .getOne()


        const check_limit_upd = await this.TAlbum_rec.createQueryBuilder('tr')
        .select(['tr.id','tr.updated_at'])
        .where('tr.user_name = :name',{ name, })
        .orderBy('tr.updated_at','ASC')
        .getMany()

        if(check_arleady_upd){
            return
        }
        if(!this_user_id || !this_album_data){
            return
        }

        if(check_limit_upd.length >= 10){

            this.TAlbum_rec.createQueryBuilder()
            .update()
            .set({
                user_id:this_user_id.id,
                user_name:name,
                album_id:this_album_data.id,
                album_name:String(this_album_data.name),
                author_name:this_album_data.user_name,
            })
            .where('id = :id',{id:check_limit_upd[0].id})
            .execute()
            return
        }

        const new_rec = this.TAlbum_rec.create({
            user_id:this_user_id.id,
            user_name:name,
            album_id:this_album_data.id,
            album_name:String(this_album_data.name),
            author_name:this_album_data.user_name,
        })

        this.TAlbum_rec.save(new_rec)
    }

    async add_new_listened_executor(name_music,req:Request){
        
        
        const user_name = await this.TMusic.findOne({
            select:['user_name'],
            where:{
                name:name_music
            }
        })



        const executor = await this.TUser.findOne({
            select:['id'],
            where:{
                name:user_name?.user_name
            }
        })




        const this_user = await this.TUser.findOne({
            select:['id'],
            where:{
                name:req.cookies['username']
            }
        })



        
        const check_arleady_added_executor = await this.TExecutor.findOne({
            select: ['id'],
            where:{
                user_id:this_user?.id,
                executor_id:executor?.id
            }
        })

        if(check_arleady_added_executor){return}

        const check_size_executors = await this.TExecutor.createQueryBuilder('t')
        .select('t.id')
        .where('t.user_id = :user_id',{ user_id: this_user?.id })
        .orderBy('t.updated_at','ASC')
        .limit(5)
        .getMany()

        if(check_size_executors.length >= 5){
            this.TExecutor.createQueryBuilder()
            .update()
            .set({
                user_id:this_user?.id,
                executor_id: executor?.id
            })
            .where('id = :id',{id:check_size_executors[0].id})
            .execute()
            return
        }
        

        const new_data = this.TExecutor.create({
            user_id:this_user?.id,
            executor_id:executor?.id
        })


        this.TExecutor.save(new_data)
    }
}