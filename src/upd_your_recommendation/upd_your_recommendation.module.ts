import { Module } from '@nestjs/common';
import { AddSongYouListenedToController } from './upd_your_recommendation.controller';
import { AddSongYouListenedToService } from './upd_your_recommendation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { TableUser } from '../../DB_Tables/TableUser';
import { Table_for_recommendation } from '../../DB_Tables/Table_for_recomendation';
import { Table_for_recommendation_playlist } from '../../DB_Tables/Table_for_recommendation_playlist';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { Table_for_recommendation_album } from '../../DB_Tables/Table_for_recommendation_album';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';

@Module({
  imports: [TypeOrmModule.forFeature([TableMusic,TableUser,Table_for_recommendation,Table_for_recommendation_playlist,Table_Playlist,TableAlbum,Table_for_recommendation_album,Table_user_favorite_executors])],
  controllers: [AddSongYouListenedToController],
  providers: [AddSongYouListenedToService]
})
export class AddSongYouListenedToModule {}
