import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistrationService } from './registration/registration.service';
import { RegistrationController } from './registration/registration.controller';
import { RegistrationModule } from './registration/registration.module';
import { TableUser } from '../DB_Tables/TableUser';
import { LoginService } from './login/login.service';
import { LoginController } from './login/login.controller';
import { LoginModule } from './login/login.module';
import { AddMusicService } from './add_music/add_music.service';
import { AddMusicController } from './add_music/add_music.controller';
import { AddMusicModule } from './add_music/add_music.module';
import { AddMusicGenreService } from './add_music_genre/add_music_genre.service';
import { AddMusicGenreController } from './add_music_genre/add_music_genre.controller';
import { AddMusicGenreModule } from './add_music_genre/add_music_genre.module';
import { TableMusic } from '../DB_Tables/TableMusic';
import { TableMusic_Genre } from '../DB_Tables/TableMusic.Genre';
import { MainService } from './main/main.service';
import { MainModule } from './main/main.module';
import { CreateAlbumModule } from './create_album/create_album.module';
import { TableAlbum } from '../DB_Tables/TableAlbum';
import { CreatePlaylistModule } from './create_playlist/create_playlist.module';
import { Table_Playlist } from '../DB_Tables/TablePlaylist';
import { Table_playlist_and_music } from '../DB_Tables/Table_Playlist.music';
import { Table_for_recommendation } from '../DB_Tables/Table_for_recomendation';
import { AddSongYouListenedToModule } from './upd_your_recommendation/upd_your_recommendation.module';
import { CreateRecommendationModule } from './create_recommendation/create_recommendation.module';
import { Table_for_recommendation_playlist } from '../DB_Tables/Table_for_recommendation_playlist';
import { Table_add_playlist } from '../DB_Tables/Table_add_playlist';
import { Table_for_recommendation_album } from '../DB_Tables/Table_for_recommendation_album';
import { Table_add_album } from '../DB_Tables/Table_add_album';
import { SelectionOfPerformersModule } from './selection_of_performers/selection_of_performers.module';
import { Table_user_favorite_executors } from '../DB_Tables/favorite_user_executors';
import { APP_GUARD } from '@nestjs/core';
import { check_login } from './add_music/add_music.guard';


@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true,}),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '434128',
      database: 'music',
      entities: [
        TableUser,
        TableMusic,
        TableMusic_Genre,
        TableAlbum,
        Table_Playlist,
        Table_playlist_and_music,
        Table_for_recommendation,
        Table_for_recommendation_playlist,
        Table_add_playlist,
        Table_for_recommendation_album,
        Table_add_album,
        Table_user_favorite_executors
      ],
      synchronize: true,
    }),
    RegistrationModule,
    LoginModule,
    AddMusicModule,
    AddMusicGenreModule,
    MainModule,
    CreateAlbumModule,
    CreatePlaylistModule,
    AddSongYouListenedToModule,
    CreateRecommendationModule,
    SelectionOfPerformersModule,
  ],



})


export class AppModule {}

