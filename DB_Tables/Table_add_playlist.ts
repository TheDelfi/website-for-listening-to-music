import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';

@Entity()
export class Table_add_playlist{
    
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false})
    playlist_id:number;

    @Column({nullable:false})
    user_id:number
}