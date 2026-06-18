import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Skill } from "./Skill.js";
import { User } from "./User.js";

@Entity("skill_versions")
export class SkillVersion {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "skill_id" })
  skillId!: string;

  @ManyToOne(() => Skill, (skill) => skill.versions)
  @JoinColumn({ name: "skill_id" })
  skill!: Skill;

  @Column({ type: "int", name: "version_number" })
  versionNumber!: number;

  @Column({ type: "text" })
  content!: string;

  @Column({ type: "varchar", name: "frontmatter_name" })
  frontmatterName!: string;

  @Column({ type: "text", name: "frontmatter_description" })
  frontmatterDescription!: string;

  @Column({ type: "varchar", name: "change_summary", nullable: true })
  changeSummary!: string | null;

  @Column({ type: "uuid", name: "created_by_id" })
  createdById!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "created_by_id" })
  createdBy!: User;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
