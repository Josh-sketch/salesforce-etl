export async function loadProductsToSalesforce(products) {
  console.log("Loading products to Salesforce...");

  const results = {
    success: 0,
    failed: 0,
    skipped: 0,
    errors: [],
  };

  // Handle empty array
  if (!products || !Array.isArray(products) || products.length === 0) {
    console.log("No products to load");
    return results;
  }

  try {
    // Check for existing products by ProductCode
    const productCodes = products
      .map((p) => `'${p.ProductCode.replace(/'/g, "\\'")}'`)
      .join(",");

    console.log("Checking for existing products...");
    const existingProducts = await conn.query(
      `SELECT Id, ProductCode FROM Product2 WHERE ProductCode IN (${productCodes})`
    );

    const existingCodes = new Set(
      existingProducts.records.map((p) => p.ProductCode)
    );
    console.log(`${existingCodes.size} products already exist`);

    // Filter out existing products
    const newProducts = products.filter(
      (p) => !existingCodes.has(p.ProductCode)
    );

    if (newProducts.length === 0) {
      console.log("All products already exist");
      results.skipped = products.length;
      return results;
    }

    console.log(`Creating ${newProducts.length} new products...`);

    // Remove _original field before sending to Salesforce
    const productsToCreate = newProducts.map(
      ({ _original, ...product }) => product
    );

    // Create products in batches of 200
    const batchSize = 200;
    for (let i = 0; i < productsToCreate.length; i += batchSize) {
      const batch = productsToCreate.slice(i, i + batchSize);

      try {
        const createResults = await conn.sobject("Product2").create(batch);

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
        if (i + batchSize < productsToCreate.length) {
          console.log(
            ` Progress: ${Math.min(i + batchSize, productsToCreate.length)}/${
              productsToCreate.length
            }`
          );
        }
      } catch (error) {
        console.error(`Batch failed: ${error.message}`);
        results.failed += batch.length;
      }
    }

    console.log(`Created ${results.success} products`);
    if (results.failed > 0) {
      console.log(`Failed: ${results.failed} products`);
    }
    if (results.skipped > 0) {
      console.log(`Skipped: ${results.skipped} products (already exist)`);
    }

    return results;
  } catch (error) {
    console.error(`Error loading products: ${error.message}`);
    throw error;
  }
}
