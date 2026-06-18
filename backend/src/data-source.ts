import "dotenv/config";
import { DataSource } from "typeorm";
import { User } from "./entities/User.js";
import { Skill } from "./entities/Skill.js";
import { SkillVersion } from "./entities/SkillVersion.js";
import { Review } from "./entities/Review.js";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/skill_manager",
  synchronize: true,
  logging: process.env.NODE_ENV === "development",
  entities: [User, Skill, SkillVersion, Review],
});
