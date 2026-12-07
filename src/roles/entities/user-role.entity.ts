import {
Entity,
PrimaryGeneratedColumn,
ManyToOne,
JoinColumn,
Unique,
Column,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Role } from './role.entitys.js';
@Entity('user_roles')
@Unique(['userId', 'roleId'])
export class UserRole {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    @Column({ name: 'user_id', type: 'uuid' })
    userId: string;
    @Column({ name: 'role_id', type: 'uuid' })
    roleId: string;
    @ManyToOne(() => User, (user) => user.userRoles, {
    onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'user_id' })
    user: User;
    @ManyToOne(() => Role, (role) => role.userRoles, {
    onDelete: 'RESTRICT',
    })
    @JoinColumn({ name: 'role_id' })
    role: Role;
}
