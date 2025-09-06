import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';

@Entity()
export class Table_playlist_and_music{
    
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false})
    id_playlist:number;

    @Column({nullable:false})
    id_music:number
}