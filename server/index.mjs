/**
 * Local Razorpay order + verify API. Run with: npm run dev:api
 * Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env (never commit secrets).
 */
import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import Razorpay from "razorpay";

const PLAN_AMOUNTS_PAISE = {
  starter: 499900,
  growth: 1299900,
  pro: 2499900,
};

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
  console.warn(
    "[razorpay-api] Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET. Create .env in project root (see .env.example).",
  );
}

const rzp =
  keyId && keySecret
    ? new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      })
    : null;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.post("/api/razorpay/create-order", async (req, res) => {
  try {
    if (!rzp) {
      return res.status(503).json({ error: "Razorpay is not configured on the server." });
    }
    const planId = req.body?.planId;
    const email = typeof req.body?.email === "string" ? req.body.email : "";
    const amount = PLAN_AMOUNTS_PAISE[planId];
    if (amount == null || typeof amount !== "number") {
      return res.status(400).json({ error: "Invalid or unpaid plan." });
    }

    const receipt = `zr_${planId}_${Date.now()}`.slice(0, 40);
    const order = await rzp.orders.create({
      amount,
      currency: "INR",
      receipt,
      notes: {
        planId,
        email: email.slice(0, 120),
      },
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (e) {
    console.error("[razorpay] create-order", e);
    return res.status(500).json({ error: e?.message ?? "Failed to create order" });
  }
});

app.post("/api/razorpay/verify-payment", (req, res) => {
  try {
    if (!keySecret) {
      return res.status(503).json({ ok: false, error: "Server misconfiguration." });
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ ok: false, error: "Missing payment fields." });
    }
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto.createHmac("sha256", keySecret).update(body).digest("hex");
    const ok = expected === razorpay_signature;
    return res.json({ ok });
  } catch (e) {
    console.error("[razorpay] verify", e);
    return res.status(500).json({ ok: false, error: "Verification failed." });
  }
});

const PORT = Number(process.env.RAZORPAY_API_PORT ?? 8787);
app.listen(PORT, () => {
  console.log(`[razorpay-api] http://localhost:${PORT}`);
});
