import {
Entity,
PrimaryGeneratedColumn,
Column,
CreateDateColumn,
UpdateDateColumn,
OneToMany,
} from 'typeorm';
import { UserRole } from '../../roles/entities/user-role.entity.js';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @Column({ name: 'nama', length: 65 })
    name: string;
    @Column({ unique: true, length: 65 })
    email: string;
    // Hanya menyimpan password hash, bukan password asli.
    @Column({ select: false })
    password: string;
    @Column({ default: true })
    isActive: boolean;
    @OneToMany(() => UserRole, (userRole) => userRole.user)
    userRoles: UserRole[];
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
