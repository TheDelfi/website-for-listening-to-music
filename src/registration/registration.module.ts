import { Module } from '@nestjs/common';
import { TableUser } from '../..//DB_Tables/TableUser';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistrationService } from './registration.service';
import { RegistrationController } from './registration.controller';



@Module({
    imports:[TypeOrmModule.forFeature([TableUser])],
    providers:[RegistrationService],
    controllers:[RegistrationController],

})
export class RegistrationModule {}
