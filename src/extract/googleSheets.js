import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

export async function extractFromGoogleSheets() {
  try {
    console.log("Extracting from Google Sheets...");

    // Load service account credentials
    const auth = new google.auth.GoogleAuth({
      keyFile: "./credentials.json", // Your downloaded JSON file
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    const sheetId = process.env.GOOGLE_SHEET_ID;
    const range = "Sheet1!A1:Z1000"; // Adjust range as needed

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: range,
    });

    const rows = response.data.values;

    if (!rows || rows.length === 0) {
      console.log("No data found in Google Sheets");
      return [];
    }

    // Convert to objects (first row is headers)
    const headers = rows[0];
    const data = rows.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || "";
      });
      return obj;
    });

    console.log(`Extracted ${data.length} records from Google Sheets`);
    return data;
  } catch (error) {
    console.error("Google Sheets extraction failed:", error.message);
    throw error;
  }
}
