import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany, UpdateDateColumn } from 'typeorm';

@Entity()
export class Table_user_favorite_executors{
    
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false})
    executor_id:number;

    @Column({nullable:false})
    user_id:number


    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
        name: 'updated_at'
      })
    updatedAt: Date;
}