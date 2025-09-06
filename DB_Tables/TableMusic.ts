import { Entity, Column, PrimaryGeneratedColumn, TableForeignKey, JoinColumn, ManyToOne, ManyToMany, UpdateDateColumn } from 'typeorm';

@Entity()
export class TableMusic{
    
    @PrimaryGeneratedColumn()
    id:number;


    @Column({
        unique:true,
        nullable:false,
    })
    name:string;


    @Column({
        nullable:false,
    })
    genre:string


    @Column({
        nullable:false,
    })
    user_name:string

    @Column({nullable:true})
    music_avatar:string

    @Column({nullable:true})
    name_album:string

    @Column({
        default:0,
        nullable:true
    })
    auditions:number

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP', // обновляется при изменении записи
        name: 'updated_at'
      })
    updatedAt: Date;
}