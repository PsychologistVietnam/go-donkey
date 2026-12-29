export const fundraising = {
  raised: 0,
  goal: 1_000_000_000,
  currency: "VND",
  publishedDonations: [],
};

export const previewDonations = [
  { id: "preview-1", displayName: "Organization 01", type: "organization", amount: 8_000_000, date: "2026-11-18", publicMessage: "For everyone who is struggling. You are not alone." },
  { id: "preview-2", displayName: "Supporter 01", type: "individual", amount: 500_000, date: "2026-11-22", publicMessage: "Wishing you a safe journey. Keep making a difference." },
  { id: "preview-3", displayName: "Organization 02", type: "organization", amount: 3_000_000, date: "2026-11-26", publicMessage: "Small acts of kindness can travel far." },
  { id: "preview-4", displayName: "Supporter 02", type: "individual", amount: 1_000_000, date: "2026-12-01", publicMessage: "Thank you for helping make support easier to find." },
  { id: "preview-5", displayName: "Supporter 03", type: "individual", amount: 250_000, date: "2026-12-03", publicMessage: "Every conversation can help someone feel heard." },
  { id: "preview-6", displayName: "Organization 03", type: "organization", amount: 2_500_000, date: "2026-12-05", publicMessage: "May this journey bring hope to more communities." },
];

export const isPreviewDonationLedger = fundraising.publishedDonations.length === 0;
export const donationLedger = isPreviewDonationLedger ? previewDonations : fundraising.publishedDonations;
