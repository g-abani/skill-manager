import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { User } from "./User.js";
import { SkillVersion } from "./SkillVersion.js";
import { Review } from "./Review.js";

export type SkillStatus =
  | "draft"
  | "in_review"
  | "changes_requested"
  | "published"
  | "archived";

@Entity("skills")
export class Skill {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", unique: true })
  name!: string;

  @Column({ type: "varchar", unique: true })
  slug!: string;

  @Column({ type: "varchar", default: "draft" })
  status!: SkillStatus;

  @Column({ type: "uuid", name: "created_by_id" })
  createdById!: string;

  @ManyToOne(() => User, (user) => user.skills)
  @JoinColumn({ name: "created_by_id" })
  createdBy!: User;

  @Column({ type: "uuid", name: "current_version_id", nullable: true })
  currentVersionId!: string | null;

  @Column({ type: "uuid", name: "published_version_id", nullable: true })
  publishedVersionId!: string | null;

  @OneToMany(() => SkillVersion, (v) => v.skill)
  versions!: SkillVersion[];

  @OneToMany(() => Review, (r) => r.skill)
  reviews!: Review[];

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
