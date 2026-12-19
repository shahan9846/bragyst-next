import mysql from "mysql2/promise";

const globalForDb = globalThis;

function getConfig() {
  return {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "bragyst_db",
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    charset: "utf8mb4",
  };
}

/**
 * Singleton MySQL pool to avoid "Too many connections" across Next.js
 * hot reloads and concurrent requests on Hostinger Cloud Startup.
 */
export function getPool() {
  if (!globalForDb.__bragystMysqlPool) {
    globalForDb.__bragystMysqlPool = mysql.createPool(getConfig());
  }
  return globalForDb.__bragystMysqlPool;
}

export async function query(sql, params = []) {
  const pool = getPool();
  const [rows] = await pool.execute(sql, params);
  return rows;
}

