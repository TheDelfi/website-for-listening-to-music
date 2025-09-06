import { Injectable, Res } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Repository } from 'typeorm';
import { DTO_registration } from '../../DTO_global/DTO_registration';
import { Response } from 'express';
import { UserRoles } from '../../roles';



@Injectable()
export class RegistrationService {
    constructor(
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
    ){}

    async POST_registration(data:DTO_registration,res: Response){
        if(!data.registration_button_submit){return false}

        const newUser = await this.TUser.create({
            name:data.registration_input_name,
            password:data.registration_input_password,
            email:data.registration_input_email,
            role:UserRoles.member

        })
        this.TUser.save(newUser)
        
        res.cookie('username',data.registration_input_name,
            {
                maxAge:1000 * 60 * 60 * 24 * 365,
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                domain: '',
            })
        // --------- END ----------
    }

}
