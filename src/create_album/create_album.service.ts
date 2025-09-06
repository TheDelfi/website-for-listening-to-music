import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { TableUser } from '../../DB_Tables/TableUser';
import { Repository } from 'typeorm';
import { DTO_albumCreate } from '../../DTO_global/DTO_album.create';
import { Request } from 'express';
import * as fs from 'fs/promises'
import * as path from 'path'


@Injectable()
export class CreateAlbumService {
        constructor(
            @InjectRepository(TableAlbum)
            private TAlbum: Repository<TableAlbum>,
        ){}


    async createAlbum(data:DTO_albumCreate,req:Request,image?:Express.Multer.File){
        if(!data.createAlbum_submit){return false}
        const user_name = req.cookies['username']
        let new_name_image
        console.log(image)
        if(image){
            console.log(1)
            if (image.mimetype.startsWith('image/')){
                console.log(2)
                new_name_image = await data.createAlbum_name + String(path.extname(image.originalname))
                await fs.writeFile(path.join(__dirname,'..','..', '..','static','image','album_avatars',new_name_image),image.buffer)
            }
            else{
                new_name_image = 'none.png'
            }
        }
        else{
            new_name_image = 'none.png'
        }
        const new_album = this.TAlbum.create({
            name:data.createAlbum_name,
            user_name:user_name,
            avatar:new_name_image
        })

        this.TAlbum.save(new_album)
    }
}
