import db from "../config.js";

const emailColumns = {
  donor: { claimed: "thank_you_claimed_at", sent: "thank_you_sent_at" },
  staff: { claimed: "staff_notice_claimed_at", sent: "staff_notice_sent_at" },
};

export async function savePayPalDonation(donation) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [donor] = await connection.execute(
      "INSERT INTO donors (display_name, email, created_at) VALUES (?, ?, UTC_TIMESTAMP())",
      [donation.name, donation.email],
    );
    await connection.execute(
      `INSERT INTO donations (donor_id, amount_vnd, status, provider, note, created_at, checkout_id,
       paypal_order_id, amount_minor, currency_code, donor_language, publish_message, anonymous_publicly)
       VALUES (?, 0, 'pending', ?, ?, UTC_TIMESTAMP(), ?, ?, ?, ?, ?, ?, ?)`,
      [donor.insertId, donation.provider, donation.message, donation.checkoutId, donation.orderId,
        donation.amountMinor, donation.currency, donation.language, donation.publishMessage, donation.anonymous],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function findPayPalDonation(provider, orderId) {
  const [rows] = await db.execute(
    `SELECT d.id, d.checkout_id, d.status, d.amount_minor, d.currency_code, d.donor_language,
        DATE_FORMAT(d.donated_at, '%Y-%m-%dT%H:%i:%sZ') AS donated_at, d.note, p.display_name, p.email
     FROM donations d JOIN donors p ON p.id = d.donor_id
     WHERE d.provider = ? AND d.paypal_order_id = ?`,
    [provider, orderId],
  );
  return rows[0];
}

export async function confirmPayPalDonation(id, captureId, capturedAt) {
  await db.execute(
    `UPDATE donations SET status = 'confirmed', provider_transaction_id = ?, donated_at = COALESCE(?, UTC_TIMESTAMP())
     WHERE id = ? AND status = 'pending'`,
    [captureId, capturedAt, id],
  );
}

export async function claimDonationEmail(id, recipient) {
  const { claimed, sent } = emailColumns[recipient];
  const [result] = await db.execute(
    `UPDATE donations SET ${claimed} = UTC_TIMESTAMP()
     WHERE id = ? AND status = 'confirmed' AND ${sent} IS NULL
     AND (${claimed} IS NULL OR ${claimed} < UTC_TIMESTAMP() - INTERVAL 5 MINUTE)`,
    [id],
  );
  return result.affectedRows === 1;
}

export async function finishDonationEmail(id, recipient, accepted) {
  const { claimed, sent } = emailColumns[recipient];
  await db.execute(
    `UPDATE donations SET ${claimed} = NULL, ${sent} = IF(?, UTC_TIMESTAMP(), NULL)
     WHERE id = ? AND ${sent} IS NULL`,
    [accepted, id],
  );
}

export async function getDonationLedger(includeSandbox) {
  const filter = includeSandbox
    ? "status = 'confirmed' AND provider = 'paypal-sandbox'"
    : "status = 'confirmed' AND (provider IS NULL OR provider <> 'paypal-sandbox')";
  const [rows] = await db.execute(
    `SELECT CAST(d.id AS CHAR) AS id,
        IF(d.checkout_id IS NOT NULL AND NOT d.anonymous_publicly, p.display_name, NULL) AS displayName,
        COALESCE(d.currency_code, 'VND') AS currency,
        COALESCE(d.amount_minor, d.amount_vnd) AS amountMinor,
        DATE_FORMAT(COALESCE(d.donated_at, d.created_at), '%Y-%m-%dT%H:%i:%sZ') AS date,
        IF(d.publish_message, d.note, NULL) AS publicMessage
     FROM donations d LEFT JOIN donors p ON p.id = d.donor_id
     WHERE ${filter}
     ORDER BY COALESCE(d.donated_at, d.created_at) DESC, d.id DESC LIMIT 100`,
  );
  const [totals] = await db.execute(
    `SELECT COALESCE(currency_code, 'VND') AS currency, SUM(COALESCE(amount_minor, amount_vnd)) AS amountMinor,
        COUNT(*) AS donationCount
     FROM donations WHERE ${filter} GROUP BY currency_code`,
  );
  return { rows, totals };
}
