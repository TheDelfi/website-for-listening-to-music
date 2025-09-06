import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { TableMusic_Genre } from '../../DB_Tables/TableMusic.Genre';
import { TableUser } from '../../DB_Tables/TableUser';
import { AddMusicService } from './add_music.service';
import { AddMusicController } from './add_music.controller';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { check_login } from './add_music.guard';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';

@Module({
    imports:[TypeOrmModule.forFeature([TableUser,TableMusic,TableMusic_Genre,TableAlbum,Table_user_favorite_executors])],
    providers:[AddMusicService,check_login],
    controllers:[AddMusicController],
    exports:[check_login]
})
export class AddMusicModule {}
