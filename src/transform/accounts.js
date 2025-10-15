export function extractAccountsFromOpportunities(opportunities) {
  console.log("Extracting unique accounts...");

  // Get unique companies
  const accountMap = new Map();

  opportunities.forEach((opp) => {
    if (opp.customer_company && !accountMap.has(opp.customer_company)) {
      accountMap.set(opp.customer_company, {
        Name: opp.customer_company,
        Type: "Prospect",
        Description: "Imported from opportunity data",
      });
    }
  });

  const accounts = Array.from(accountMap.values());
  console.log(`Found ${accounts.length} unique accounts`);

  return accounts;
}
