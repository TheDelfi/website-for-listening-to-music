import { Module } from '@nestjs/common';
import { CreateRecommendationController } from './create_recommendation.controller';
import { CreateRecommendationService } from './create_recommendation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableMusic } from '../../DB_Tables/TableMusic';
import { TableMusic_Genre } from '../../DB_Tables/TableMusic.Genre';
import { TableUser } from '../../DB_Tables/TableUser';
import { TableAlbum } from '../../DB_Tables/TableAlbum';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';
import { Table_playlist_and_music } from '../../DB_Tables/Table_Playlist.music';
import { Table_for_recommendation } from '../../DB_Tables/Table_for_recomendation';
import { Table_for_recommendation_playlist } from '../../DB_Tables/Table_for_recommendation_playlist';
import { Table_for_recommendation_album } from '../../DB_Tables/Table_for_recommendation_album';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';


@Module({
  imports: [TypeOrmModule.forFeature([TableMusic,TableMusic_Genre,TableUser,TableAlbum,Table_Playlist,Table_playlist_and_music,Table_for_recommendation,Table_for_recommendation_playlist,Table_for_recommendation_album,Table_user_favorite_executors])],
  controllers: [CreateRecommendationController],
  providers: [CreateRecommendationService]
})
export class CreateRecommendationModule {}
