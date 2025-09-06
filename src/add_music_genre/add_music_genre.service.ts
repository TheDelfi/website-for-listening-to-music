import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableMusic_Genre } from '../../DB_Tables/TableMusic.Genre';
import { Repository } from 'typeorm';
import { DTO_music_genre } from '../../DTO_global/DTO_music.genre';

@Injectable()
export class AddMusicGenreService {
    constructor(
        @InjectRepository(TableMusic_Genre)
        private Tgenre: Repository<TableMusic_Genre>,
    ){}

    async add_new_genre(data:DTO_music_genre){
        if(!data.music_genre_button){return false}
        
        const unique_genre = await this.Tgenre.createQueryBuilder('TableMusic_Genre')
        .select('TableMusic_Genre.genre')
        .where('TableMusic_Genre.genre = :new_genre',{new_genre:data.music_genre_input})
        .getOne()
        
        if(unique_genre){return false}
        const new_genree = this.Tgenre.create({genre:data.music_genre_input})
        this.Tgenre.save(new_genree)


    }

}
