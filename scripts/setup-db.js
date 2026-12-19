import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { SEED_POSTS } from "../src/data/seed-posts.js";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function run() {
  const root = process.cwd();
  loadEnvFile(path.join(root, ".env.local"));
  loadEnvFile(path.join(root, ".env"));

  const dbName = process.env.DB_NAME || "bragyst_db";
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
    charset: "utf8mb4",
  });

  console.log(`Connected to MySQL. Ensuring database "${dbName}" exists...`);
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.query(`USE \`${dbName.replace(/`/g, "")}\`;`);

  const schemaSql = fs.readFileSync(path.join(root, "database", "schema.sql"), "utf8");
  await connection.query(schemaSql);
  console.log("Schema applied.");

  const adminName = process.env.ADMIN_NAME || "Bragyst Admin";
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bragyst.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await connection.execute(
    `INSERT INTO admin_users (name, email, password_hash, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    [adminName, adminEmail, passwordHash]
  );
  console.log(`Admin account ready: ${adminEmail}`);

  for (const post of SEED_POSTS) {
    await connection.execute(
      `INSERT IGNORE INTO blog_posts
       (slug, title, category, category_label, excerpt, content, cover_image, cover_alt, author, read_time, featured, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        post.slug,
        post.title,
        post.category,
        post.category_label,
        post.excerpt,
        post.content,
        post.cover_image,
        post.cover_alt,
        post.author,
        post.read_time,
        post.featured ? 1 : 0,
        post.status,
        post.published_at || null,
      ]
    );
  }
  console.log(`Seeded ${SEED_POSTS.length} blog posts (existing slugs skipped).`);

  await connection.end();
  console.log("Done!");
}

run().catch((err) => {
  console.error("Database setup failed:", err.message);
  process.exit(1);
});

