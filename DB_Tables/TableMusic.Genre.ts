import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany } from 'typeorm';

@Entity()
export class TableMusic_Genre{
    @PrimaryGeneratedColumn()
    id:number

    @Column()
    genre:string
}