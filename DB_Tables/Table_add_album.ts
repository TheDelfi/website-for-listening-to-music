import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';

@Entity()
export class Table_add_album{
    
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false})
    album_id:number;

    @Column({nullable:false})
    user_id:number
}