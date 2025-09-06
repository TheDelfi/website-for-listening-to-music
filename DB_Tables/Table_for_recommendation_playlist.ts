import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Table_for_recommendation_playlist{
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    user_id:number;

    @Column()
    user_name:string;

    @Column()
    playlist_id:number;

    @Column()
    playlist_name:string;

    @Column()
    author_name:string

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
        name: 'updated_at'
      })
    updatedAt: Date;

}