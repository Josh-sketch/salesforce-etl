import { conn } from "../config/salesforce.js";

export async function loadAccountsToSalesforce(accounts) {
  console.log("Loading accounts to Salesforce...");

  const results = {
    success: 0,
    failed: 0,
    errors: [],
  };

  // Check for existing accounts first
  const accountNames = accounts
    .map((a) => `'${a.Name.replace(/'/g, "\\'")}'`)
    .join(",");
  const existingAccounts = await conn.query(
    `SELECT Id, Name FROM Account WHERE Name IN (${accountNames})`
  );

  const existingMap = new Map();
  existingAccounts.records.forEach((acc) => {
    existingMap.set(acc.Name, acc.Id);
  });

  console.log(
    `   ℹ️  ${existingAccounts.records.length} accounts already exist`
  );

  // Filter out existing accounts
  const newAccounts = accounts.filter((a) => !existingMap.has(a.Name));

  if (newAccounts.length === 0) {
    console.log("All accounts already exist");
    return {
      success: accounts.length,
      failed: 0,
      errors: [],
      accountMap: existingMap,
    };
  }

  console.log(`Creating ${newAccounts.length} new accounts...`);

  // Create accounts in batches of 200 (Salesforce limit)
  const batchSize = 200;
  for (let i = 0; i < newAccounts.length; i += batchSize) {
    const batch = newAccounts.slice(i, i + batchSize);

    try {
      const createResults = await conn.sobject("Account").create(batch);

      createResults.forEach((result, index) => {
        if (result.success) {
          results.success++;
          existingMap.set(batch[index].Name, result.id);
        } else {
          results.failed++;
          results.errors.push({
            record: batch[index],
            error: result.errors.join(", "),
          });
        }
      });
    } catch (error) {
      console.error(`Batch failed: ${error.message}`);
      results.failed += batch.length;
    }
  }

  console.log(`Created ${results.success} accounts`);
  if (results.failed > 0) {
    console.log(`Failed: ${results.failed} accounts`);
  }

  return { ...results, accountMap: existingMap };
}

export async function loadOpportunitiesToSalesforce(opportunities, accountMap) {
  console.log("Loading opportunities to Salesforce...");

  const results = {
    success: 0,
    failed: 0,
    errors: [],
  };

  // Add AccountId to each opportunity
  const oppsWithAccountId = opportunities
    .map((opp) => {
      const accountId = accountMap.get(opp.AccountName);

      if (!accountId) {
        console.log(`No account found for: ${opp.AccountName}`);
        return null;
      }

      // Remove AccountName and add AccountId
      const { AccountName, _original, ...oppData } = opp;
      return {
        ...oppData,
        AccountId: accountId,
      };
    })
    .filter((opp) => opp !== null);

  console.log(`Creating ${oppsWithAccountId.length} opportunities...`);

  // Create opportunities in batches
  const batchSize = 200;
  for (let i = 0; i < oppsWithAccountId.length; i += batchSize) {
    const batch = oppsWithAccountId.slice(i, i + batchSize);

    try {
      const createResults = await conn.sobject("Opportunity").create(batch);

      createResults.forEach((result, index) => {
        if (result.success) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push({
            record: batch[index],
            error: result.errors.join(", "),
          });
        }
      });

      // Show progress for large batches
      if (i + batchSize < oppsWithAccountId.length) {
        console.log(
          `   ⏳ Progress: ${Math.min(
            i + batchSize,
            oppsWithAccountId.length
          )}/${oppsWithAccountId.length}`
        );
      }
    } catch (error) {
      console.error(`Batch failed: ${error.message}`);
      results.failed += batch.length;
    }
  }

  console.log(`Created ${results.success} opportunities`);
  if (results.failed > 0) {
    console.log(`Failed: ${results.failed} opportunities`);
  }

  return results;
}
