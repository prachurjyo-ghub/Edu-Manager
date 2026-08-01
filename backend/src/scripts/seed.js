require("../config/env");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Admin = require("../modules/admins/admin.model");

async function seed() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_SEED !== "true") {
    throw new Error("Seeding is disabled in production. Set ALLOW_PRODUCTION_SEED=true for a deliberate one-time bootstrap.");
  }

  const email = String(process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.SEED_ADMIN_PASSWORD || "");
  const name = String(process.env.SEED_ADMIN_NAME || "").trim();
  if (!email || !name || password.length < 12) {
    throw new Error(
      "SEED_ADMIN_EMAIL, SEED_ADMIN_NAME, and a SEED_ADMIN_PASSWORD of at least 12 characters are required.",
    );
  }

  await connectDB();

  const existing = await Admin.findOne({ email });

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({
      name,
      email,
      passwordHash,
      role: "admin",
    });
    console.log(`Seeded admin account: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
