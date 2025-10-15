import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export async function extractFromAPI() {
  try {
    console.log("Calling Products API...");
    console.log(`URL: ${process.env.PRODUCTS_API_URL}`);

    const response = await axios.get(process.env.PRODUCTS_API_URL, {
      timeout: 60000,
    });

    console.log("API Response received");

    let products = response.data;

    // DEBUG: Show what we got
    console.log(`   DEBUG - Type: ${typeof products}`);
    console.log(`   DEBUG - Is Array: ${Array.isArray(products)}`);
    if (products && typeof products === "object") {
      console.log(`   DEBUG - Keys: ${Object.keys(products).slice(0, 5)}`);
      console.log(
        `   DEBUG - First item: ${JSON.stringify(
          products[0] || products.products?.[0]
        ).substring(0, 100)}`
      );
    }

    // Handle the response
    if (Array.isArray(products)) {
      console.log(`Extracted ${products.length} products from API`);
      return products;
    }

    if (products.products && Array.isArray(products.products)) {
      console.log(`Extracted ${products.products.length} products from API`);
      return products.products;
    }

    if (typeof products === "string") {
      products = JSON.parse(products);
      if (Array.isArray(products)) {
        console.log(`   Extracted ${products.length} products from API`);
        return products;
      }
    }

    console.log("Could not extract products");
    return [];
  } catch (error) {
    console.error("Error:", error.message);
    return [];
  }
}
