import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Table_user_favorite_executors } from '../../DB_Tables/favorite_user_executors';
import { TableUser } from '../../DB_Tables/TableUser';
import { Request, Response } from 'express';
import { Repository } from 'typeorm';



@Injectable()
export class SelectionOfPerformersService {
    constructor(
        @InjectRepository(Table_user_favorite_executors)
        private Texecutor: Repository<Table_user_favorite_executors>,
        @InjectRepository(TableUser)
        private TUser: Repository<TableUser>,
    ){}

    async read_favorite_executor(req:Request):Promise<boolean>{
        const id = await this.TUser.findOne({
            select:['id'],
            where:{
                name:req?.cookies['username']
            }
        })

        const check_if_user_have_favorite_executors = await this.Texecutor.findOne({
            where:{
                user_id:id?.id
            }
        })

        if(!check_if_user_have_favorite_executors){
            return false
        }
        else{
            return true
        }
    }



    async show_list_selections_executors(req:Request){

        const executors = await this.TUser.createQueryBuilder('t')
        .select(['t.id','t.name','t.avatar'])
        .where('t.role = :role',{role:'executor'})
        .orderBy('t.name','ASC')
        .limit(20)
        .getMany()


        return executors
    }




    async add_new_executor(req:Request,body:any,res:Response){
        const name = req.cookies['username']
        const id = await this.TUser.findOne({
            select:['id'],
            where:{
                name
            }
        })
        

        for(let i of body.executors){

            const new_data = this.Texecutor.create({
                user_id:id?.id,
                executor_id:i
            })

            this.Texecutor.save(new_data)

        }

        res.redirect('/')
    }

    async search_executor(body:any){
        const result = await this.TUser.createQueryBuilder('user')
        .select(['user.id','user.name','user.avatar'])
        .where('(SIMILARITY(user.name, :name) > 0.2 OR user.name ILIKE :name) AND user.role = :executor', { name: `%${body.executor_search}%`, executor:'executor' })
        .limit(30)
        .orderBy('user.name','ASC')
        .getMany()

        return result
    }
}
