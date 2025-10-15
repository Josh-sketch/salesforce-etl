import cron from "node-cron";
import dotenv from "dotenv";
import { runETL } from "./index.js";

dotenv.config();

console.log("\n" + "=".repeat(60));
console.log(" ETL SCHEDULER STARTED");
console.log("=".repeat(60) + "\n");

// Incremental sync every hour
cron.schedule("0 * * * *", async () => {
  console.log(`\n [${new Date().toLocaleString()}] Hourly sync triggered`);
  try {
    await runETL(true); // true = incremental only
  } catch (error) {
    console.error("Sync failed:", error.message);
  }
});

// Full sync every night at 2 AM
cron.schedule("0 2 * * *", async () => {
  console.log(
    `\n🌙 [${new Date().toLocaleString()}] Nightly full sync triggered`
  );
  try {
    await runETL(false); // false = full sync
  } catch (error) {
    console.error("Sync failed:", error.message);
  }
});

console.log("Scheduler is running:");
console.log("Incremental sync: Every hour");
console.log("Full sync: Every day at 2:00 AM\n");

// Keep process alive
process.stdin.resume();
