import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableUser } from '../../DB_Tables/TableUser';
import { Repository } from 'typeorm';
import { DTO_login } from '../../DTO_global/DTO_login';
import { Response } from 'express';


@Injectable()
export class LoginService {
    constructor(
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
    ){}

    async login_user(data:DTO_login,res:Response){

        if(!data.login_button_submit){return false}

        const old_user = await this.TUser.createQueryBuilder('tableuser')
        .select(['tableuser.name','tableuser.password'])
        .where('tableuser.name = :name',{name:data.login_input_name})
        .getOne()


        if(!old_user){return false}
        else if(old_user.password !== data.login_input_password){return false}

        res.cookie('username',data.login_input_name,
            {
                maxAge:1000 * 60 * 60 * 24 * 365,
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                domain: '',
            })

        // --------- END ------------
    }
}
