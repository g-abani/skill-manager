import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Skill } from "./Skill.js";
import { SkillVersion } from "./SkillVersion.js";
import { User } from "./User.js";

export type ReviewStatus =
  | "pending"
  | "in_progress"
  | "approved"
  | "rejected"
  | "changes_requested";

@Entity("reviews")
export class Review {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "skill_id" })
  skillId!: string;

  @ManyToOne(() => Skill, (skill) => skill.reviews)
  @JoinColumn({ name: "skill_id" })
  skill!: Skill;

  @Column({ type: "uuid", name: "version_id" })
  versionId!: string;

  @ManyToOne(() => SkillVersion)
  @JoinColumn({ name: "version_id" })
  version!: SkillVersion;

  @Column({ type: "uuid", name: "reviewer_id", nullable: true })
  reviewerId!: string | null;

  @ManyToOne(() => User, (user) => user.reviews, { nullable: true })
  @JoinColumn({ name: "reviewer_id" })
  reviewer!: User | null;

  @Column({ type: "varchar", default: "pending" })
  status!: ReviewStatus;

  @Column({ type: "text", nullable: true })
  feedback!: string | null;

  @Column({ type: "text", name: "test_results", nullable: true })
  testResults!: string | null;

  @Column({ type: "uuid", name: "requested_by_id" })
  requestedById!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "requested_by_id" })
  requestedBy!: User;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
