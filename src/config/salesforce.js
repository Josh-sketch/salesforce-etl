import jsforce from "jsforce";
import dotenv from "dotenv";

dotenv.config();

const conn = new jsforce.Connection({
  loginUrl: process.env.SF_LOGIN_URL,
});

export async function connectToSalesforce() {
  try {
    await conn.login(process.env.SF_USERNAME, process.env.SF_PASSWORD);
    console.log("Connected to Salesforce");
    console.log(`   User: ${conn.userInfo.organizationId}`);
    return conn;
  } catch (error) {
    console.error("alesforce connection failed:", error.message);
    throw error;
  }
}

export { conn };
