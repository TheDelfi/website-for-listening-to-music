import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';
import { SelectionOfPerformersService } from './selection_of_performers.service';
import { SelectionOfPerformersController } from './selection_of_performers.controller';


@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      TableUser,
      Table_user_favorite_executors
    ])
  ],
  controllers: [SelectionOfPerformersController],
  providers: [SelectionOfPerformersService],
  exports: [SelectionOfPerformersService]
})
export class SelectionOfPerformersModule {}
