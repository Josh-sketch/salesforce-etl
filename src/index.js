import dotenv from "dotenv";
import { connectToSalesforce } from "./config/salesforce.js";
import { extractFromMySQL } from "./extract/mysql.js";
import { transformOpportunities } from "./transform/opportunities.js";
import { extractAccountsFromOpportunities } from "./transform/accounts.js";
import {
  loadAccountsToSalesforce,
  loadOpportunitiesToSalesforce,
} from "./load/salesforce.js";

dotenv.config();

async function runETL(incrementalOnly = false) {
  const syncType = incrementalOnly ? "INCREMENTAL" : "FULL";

  console.log("\n" + "=".repeat(60));
  console.log(`SALESFORCE ETL PIPELINE (${syncType} SYNC)`);
  console.log("=".repeat(60) + "\n");

  try {
    // Step 1: Connect to Salesforce
    console.log("STEP 1: Connecting to Salesforce");
    await connectToSalesforce();
    console.log("");

    // Step 2: Extract data
    console.log("STEP 2: Extracting Data");
    console.log("MySQL Database (Opportunities)");
    const opportunities = await extractFromMySQL(incrementalOnly);
    console.log("");

    // Step 3: Transform data
    console.log("STEP 3: Transforming Data");
    const transformedOpportunities = transformOpportunities(opportunities);
    const accounts = extractAccountsFromOpportunities(opportunities);
    console.log("");

    // Step 4: Load to Salesforce
    console.log(" STEP 4: Loading to Salesforce");

    console.log("\n Loading Accounts:");
    const accountResults = await loadAccountsToSalesforce(accounts);

    console.log("\n Loading Opportunities:");
    const oppResults = await loadOpportunitiesToSalesforce(
      transformedOpportunities,
      accountResults.accountMap
    );

    // Final Summary
    console.log("\n" + "=".repeat(60));
    console.log("ETL PIPELINE COMPLETE");
    console.log("=".repeat(60));
    console.log(`Accounts created:        ${accountResults.success}`);
    console.log(`Opportunities created:   ${oppResults.success}`);
    console.log(
      ` Total failures:          ${accountResults.failed + oppResults.failed}`
    );
    console.log("=".repeat(60) + "\n");
  } catch (error) {
    console.error("\n ETL Pipeline Failed:", error.message);
    throw error;
  }
}

// Simple execution
console.log("Initializing ETL Pipeline...\n");

runETL()
  .then((result) => {
    console.log("ETL completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });

export { runETL };
