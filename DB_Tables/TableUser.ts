import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';


@Entity()
export class TableUser{
    
    @PrimaryGeneratedColumn()
    id:number;


    @Column({
        unique:true,
        nullable:false,
    })
    name:string;


    @Column({
        unique:true,
        nullable:false,
    })
    email:string;


    @Column({
        unique:false,
        nullable:true,
    })
    password:string;

    
    @Column({
        default:'none.png',
        nullable:true,
    })
    avatar:string;

    @Column({nullable:true})
    role:string
}