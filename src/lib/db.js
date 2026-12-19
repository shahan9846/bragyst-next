import mysql from "mysql2/promise";

const globalForDb = globalThis;

function getConfig() {
  const shared = {
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    charset: "utf8mb4",
  };

  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    return {
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ""),
      ...shared,
    };
  }

  return {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "bragyst_db",
    ...shared,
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

