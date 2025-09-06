import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';


@Entity()
export class Table_Playlist{

    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false})
    name:string

    @Column({nullable:false})
    user_name:string

    @Column({nullable:true})
    avatar:string

    
}