import { Module } from '@nestjs/common';
import { CreatePlaylistController } from './create_playlist.controller';
import { CreatePlaylistService } from './create_playlist.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Table_Playlist } from '../../DB_Tables/TablePlaylist';


@Module({
  imports:[TypeOrmModule.forFeature([Table_Playlist])],
  controllers: [CreatePlaylistController],
  providers: [CreatePlaylistService]
})
export class CreatePlaylistModule {}
