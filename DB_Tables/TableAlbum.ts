import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';


@Entity()
export class TableAlbum{
    
    @PrimaryGeneratedColumn()
    id:number;


    @Column({
        unique:true,
        nullable:false
    })
    name:String;


    @Column()
    user_name:string;


    @Column({nullable:true})
    avatar:string
}