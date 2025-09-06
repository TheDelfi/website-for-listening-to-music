import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableMusic_Genre } from '../../DB_Tables/TableMusic.Genre';
import { AddMusicGenreService } from './add_music_genre.service';
import { AddMusicGenreController } from './add_music_genre.controller';

@Module({
    imports:[TypeOrmModule.forFeature([TableMusic_Genre])],
    providers:[AddMusicGenreService],
    controllers:[AddMusicGenreController]
})
export class AddMusicGenreModule {}
