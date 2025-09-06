import { Module } from '@nestjs/common';
import { LoginService } from './login.service';
import { LoginController } from './login.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';

@Module({
    imports:[TypeOrmModule.forFeature([TableUser])],
    providers:[LoginService],
    controllers:[LoginController],
})
export class LoginModule {}
