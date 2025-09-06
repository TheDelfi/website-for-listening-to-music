import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { TableMusic_Genre } from '../../DB_Tables/TableMusic.Genre';
import { Repository } from 'typeorm';
import { DTO_music } from '../../DTO_global/DTO_music';
import { Request } from 'express';
import * as fs from 'fs/promises'
import * as path from 'path'
import { TableAlbum } from '../../DB_Tables/TableAlbum';


@Injectable()
export class AddMusicService {
    constructor(
        @InjectRepository(TableMusic_Genre)
        private Tgenre: Repository<TableMusic_Genre>,
        @InjectRepository(TableMusic)
        private TMusic: Repository<TableMusic>,
        @InjectRepository(TableAlbum)
        private TAlbum: Repository<TableAlbum>,
    ){}

    async return_all_genres(req:Request){
        const all_genres = await this.Tgenre.createQueryBuilder('tablemusic_genre')
        .select('tablemusic_genre.genre')
        .getMany()

        const current_username = req.cookies['username']
        const All_albums_of_this_user = await this.TAlbum.createQueryBuilder('tablealbum')
        .select('tablealbum.name')
        .where('tablealbum.user_name = :user',{user:current_username})
        .getMany()
        
        return [all_genres,All_albums_of_this_user]
    }

    async add_music(music:Express.Multer.File,data:DTO_music,req:Request){
        if(!data.music_button_submit){return false}
        else if (!music.mimetype.startsWith('audio/')) { return false }

        if(music.size > 128006393){
            return
        }
        
        const author = req.cookies['username']
        const check_uniq_nameMus = await this.TMusic.createQueryBuilder('tablemusic')
        .select('tablemusic.name')
        .where('tablemusic.name = :musName',{musName:data.music_input_name})
        .getOne()
        if (check_uniq_nameMus){return false}
        const avatar = await this.TAlbum.createQueryBuilder('tablealbum')
        .select('tablealbum.avatar')
        .where('tablealbum.name = :alb_name',{alb_name:data.music_select_album})
        .getOne()
        const music_avatar = avatar?.avatar
        const nameMusic = String(data.music_input_name) + String(path.extname(music.originalname))

        const create_music = this.TMusic.create({
            name:nameMusic,
            user_name:author,
            genre:data.music_select_genre,
            name_album:data.music_select_album,
            music_avatar: music_avatar || 'none.png',
        })
        await this.TMusic.save(create_music)
        await fs.writeFile(path.join(__dirname,'..','..','..','static','music',nameMusic),music.buffer)
    }
}
