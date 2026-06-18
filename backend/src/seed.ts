import "reflect-metadata";
import "dotenv/config";
import bcrypt from "bcrypt";
import { AppDataSource } from "./data-source.js";
import { User } from "./entities/User.js";

const SEED_USERS = [
  { email: "author@adobe.com", name: "Alice Author", role: "author" as const, password: "author123" },
  { email: "reviewer@adobe.com", name: "Bob Reviewer", role: "reviewer" as const, password: "reviewer123" },
  { email: "admin@adobe.com", name: "Carol Admin", role: "admin" as const, password: "admin123" },
];

async function seed() {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(User);

  for (const u of SEED_USERS) {
    const exists = await repo.findOne({ where: { email: u.email } });
    if (exists) {
      console.log(`User ${u.email} already exists, skipping`);
      continue;
    }

    const passwordHash = await bcrypt.hash(u.password, 10);
    const user = repo.create({
      email: u.email,
      name: u.name,
      role: u.role,
      passwordHash,
    });
    await repo.save(user);
    console.log(`Created user: ${u.email} (${u.role})`);
  }

  console.log("Seed complete");
  await AppDataSource.destroy();
}

seed().catch(console.error);
