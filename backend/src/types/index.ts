import type { Request } from "express";
import type { UserRole } from "../entities/User.js";

export interface AuthPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export interface SkillMetadata {
  name: string;
  description: string;
}

export interface ParsedFrontmatter {
  name: string;
  description: string;
  body: string;
}
