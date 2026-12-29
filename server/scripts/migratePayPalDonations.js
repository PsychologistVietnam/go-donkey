import db from "../config.js";

const columns = {
  checkout_id: "CHAR(36) NULL",
  paypal_order_id: "VARCHAR(36) NULL",
  amount_minor: "BIGINT UNSIGNED NULL",
  currency_code: "CHAR(3) NULL",
  donor_language: "CHAR(2) NULL",
  publish_message: "BOOLEAN NOT NULL DEFAULT FALSE",
  anonymous_publicly: "BOOLEAN NOT NULL DEFAULT FALSE",
  thank_you_claimed_at: "DATETIME NULL",
  thank_you_sent_at: "DATETIME NULL",
  staff_notice_claimed_at: "DATETIME NULL",
  staff_notice_sent_at: "DATETIME NULL",
};

try {
  const [existingColumns] = await db.query("SHOW COLUMNS FROM donations");
  const [existingIndexes] = await db.query("SHOW INDEX FROM donations");
  const names = new Set(existingColumns.map((column) => column.Field));
  const indexes = new Set(existingIndexes.map((index) => index.Key_name));
  const changes = Object.entries(columns)
    .filter(([name]) => !names.has(name))
    .map(([name, definition]) => `ADD COLUMN ${name} ${definition}`);
  if (!indexes.has("uq_donations_checkout")) changes.push("ADD UNIQUE KEY uq_donations_checkout (checkout_id)");
  if (!indexes.has("uq_donations_paypal_order")) changes.push("ADD UNIQUE KEY uq_donations_paypal_order (provider, paypal_order_id)");
  if (!indexes.has("uq_donations_paypal_capture")) {
    // The generated value only indexes PayPal captures, leaving older providers' references alone.
    if (!names.has("paypal_capture_key")) {
      changes.push(`ADD COLUMN paypal_capture_key VARCHAR(255) GENERATED ALWAYS AS
        (CASE WHEN provider IN ('paypal-sandbox', 'paypal-live')
         THEN CONCAT(provider, ':', provider_transaction_id) END) VIRTUAL`);
    }
    changes.push("ADD UNIQUE KEY uq_donations_paypal_capture (paypal_capture_key)");
  }
  if (changes.length) await db.query(`ALTER TABLE donations ${changes.join(", ")}`);
  console.log("PayPal donation schema is ready.");
} catch (error) {
  console.error("PayPal migration failed:", error.code || error.name);
  process.exitCode = 1;
} finally {
  await db.end();
}
