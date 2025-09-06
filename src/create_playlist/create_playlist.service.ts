import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';
import { Repository } from 'typeorm';
import { DTO_albumCreate } from '../../DTO_global/DTO_album.create';
import { Request, Response } from 'express';
import { DTO_playlist } from 'DTO_global/DTO_playlist.create';
import * as fs from 'fs/promises'
import * as path from 'path'


@Injectable()
export class CreatePlaylistService {
    constructor(@InjectRepository(Table_Playlist)
    private Tplaylist: Repository<Table_Playlist>,){}


    async create_playlist(body:DTO_playlist,req:Request,file?:Express.Multer.File ){

        
        if(!body.playlist_submit){return false}
        let avatar = 'none.png'



        let name = 'Мой плейлист'
        
        if(body.playlist_name){
            name = body.playlist_name
        }

        if(file && file.mimetype.startsWith('image/')){
            console.log('yes')
            
            avatar = file.originalname
            fs.writeFile(path.join(__dirname,'..','..', '..', 'static','image','playlist_avatars',file.originalname),file.buffer)
        }
        

        const user_name = req.cookies['username']
        const new_playlist = this.Tplaylist.create({
            name,
            user_name,
            avatar,
        })
        
        

        await this.Tplaylist.save(new_playlist)

    }

}
