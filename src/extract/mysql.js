import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const SYNC_FILE = "./data/last-sync.json";

function getLastSyncTime() {
  try {
    if (fs.existsSync(SYNC_FILE)) {
      const data = JSON.parse(fs.readFileSync(SYNC_FILE, "utf8"));
      return data.mysql;
    }
  } catch (error) {
    console.log("No previous sync time found");
  }
  return null;
}

function saveLastSyncTime() {
  try {
    let data = {};
    if (fs.existsSync(SYNC_FILE)) {
      data = JSON.parse(fs.readFileSync(SYNC_FILE, "utf8"));
    }
    data.mysql = new Date().toISOString();

    const dir = path.dirname(SYNC_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(SYNC_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Failed to save sync time:", error);
  }
}

export async function extractFromMySQL(incrementalOnly = false) {
  let connection;

  try {
    console.log("Connecting to MySQL...");

    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE,
    });

    console.log("Connected to MySQL");

    let query = "SELECT * FROM opportunities";
    let params = [];

    if (incrementalOnly) {
      const lastSync = getLastSyncTime();
      if (lastSync) {
        console.log(`Last sync: ${lastSync}`);
        console.log("Fetching only new/updated records...");
        query += " WHERE created_date > ? OR imported_at > ?";
        params = [lastSync, lastSync];
      } else {
        console.log("First sync - fetching all records");
      }
    }

    const [rows] = await connection.execute(query, params);

    console.log(`Extracted ${rows.length} opportunity records`);

    // Save sync time after successful extraction
    if (rows.length > 0 || !incrementalOnly) {
      saveLastSyncTime();
    }

    return rows;
  } catch (error) {
    console.error("Error:", error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}
