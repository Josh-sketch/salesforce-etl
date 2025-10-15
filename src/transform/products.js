export function transformProducts(productsData) {
  console.log("Transforming products...");

  // Ensure it's an array
  let products = Array.isArray(productsData) ? productsData : [];

  if (products.length === 0) {
    console.log("No products to transform");
    return [];
  }

  const transformed = products.map((product) => {
    return {
      // Salesforce Product2 standard fields
      Name: product.name || `Product ${product.product_id}`,
      ProductCode: product.sku || product.product_id,
      Description: product.description || "",
      IsActive: product.in_stock === true || product.in_stock === "true",
      Family: product.category || "Other",

      // Store original data
      _original: {
        id: product.product_id,
        vendor: product.vendor,
        price: product.price,
        stock_quantity: product.stock_quantity,
      },
    };
  });

  console.log(`Transformed ${transformed.length} products`);
  return transformed;
}

// Remove duplicates by product code
export function deduplicateProducts(products) {
  console.log("Removing duplicate products...");

  const seen = new Map();
  const unique = [];

  products.forEach((product) => {
    const key = product.ProductCode;
    if (!seen.has(key)) {
      seen.set(key, true);
      unique.push(product);
    }
  });

  const duplicates = products.length - unique.length;
  if (duplicates > 0) {
    console.log(`Removed ${duplicates} duplicates`);
  }

  console.log(`${unique.length} unique products`);
  return unique;
}
