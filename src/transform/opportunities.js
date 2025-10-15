import dotenv from "dotenv";
dotenv.config();

export function transformOpportunities(opportunities) {
  console.log("Transforming opportunities...");

  const transformed = opportunities.map((opp) => {
    return {
      // Map to Salesforce Opportunity fields
      Name: opp.opportunity_name || `Opportunity ${opp.opportunity_id}`,
      StageName: mapStage(opp.stage),
      Amount: parseFloat(opp.amount) || 0,
      CloseDate: formatDate(opp.close_date),
      Probability: parseInt(opp.probability) || 0,

      // Account info (we'll create accounts separately)
      AccountName: opp.customer_company,

      // Additional fields
      LeadSource: opp.lead_source || "Other",
      NextStep: opp.next_step || "",

      // Custom fields to track source
      Description: `Imported from MySQL - Original ID: ${opp.opportunity_id}`,

      // Store original data for reference
      _original: {
        opportunity_id: opp.opportunity_id,
        customer_email: opp.customer_email,
        product_type: opp.product_type,
        sales_rep: opp.sales_rep,
      },
    };
  });

  console.log(`Transformed ${transformed.length} opportunities`);
  return transformed;
}

function mapStage(stage) {
  // Map your stages to Salesforce standard stages
  const stageMapping = {
    Prospecting: "Prospecting",
    Qualification: "Qualification",
    "Needs Analysis": "Needs Analysis",
    "Value Proposition": "Value Proposition",
    Proposal: "Proposal/Price Quote",
    Negotiation: "Negotiation/Review",
    "Closed Won": "Closed Won",
    "Closed Lost": "Closed Lost",
  };

  return stageMapping[stage] || "Prospecting";
}

function formatDate(dateString) {
  if (!dateString) {
    // Default to 30 days from now if no date
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    return futureDate.toISOString().split("T")[0];
  }

  // Ensure date is in YYYY-MM-DD format
  const date = new Date(dateString);
  return date.toISOString().split("T")[0];
}
