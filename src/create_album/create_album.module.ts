import { Module } from '@nestjs/common';
import { CreateAlbumService } from './create_album.service';
import { CreateAlbumController } from './create_album.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableAlbum } from '../../DB_Tables/TableAlbum';

@Module({
  imports:[TypeOrmModule.forFeature([TableAlbum])],
  providers: [CreateAlbumService],
  controllers: [CreateAlbumController]
})
export class CreateAlbumModule {}
