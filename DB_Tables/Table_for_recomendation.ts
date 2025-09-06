import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Table_for_recommendation{
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    user_id:number;

    @Column()
    user_name:string;

    @Column()
    music_id:number;

    @Column()
    music_name:string;

    @Column()
    music_genre:string

    @Column()
    author_name:string

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP', // обновляется при изменении записи
        name: 'updated_at'
      })
    updatedAt: Date;

}