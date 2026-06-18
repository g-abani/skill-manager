import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { Skill } from "./Skill.js";
import { Review } from "./Review.js";

export type UserRole = "author" | "reviewer" | "admin";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", unique: true })
  email!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "varchar", name: "password_hash" })
  passwordHash!: string;

  @Column({ type: "varchar", default: "author" })
  role!: UserRole;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @OneToMany(() => Skill, (skill) => skill.createdBy)
  skills!: Skill[];

  @OneToMany(() => Review, (review) => review.reviewer)
  reviews!: Review[];
}
