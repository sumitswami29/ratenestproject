require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./config/db");

async function seed() {
  const name = process.env.ADMIN_NAME || "System Administrator";
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@123";
  const address = process.env.ADMIN_ADDRESS || "System Administration Office";

  if (password.length < 8 || !/[A-Z]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    throw new Error("Seed admin password must be 8-16 characters with uppercase and special characters.");
  }

  const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length) {
    console.log("Administrator already exists.");
  } else {
    const hash = await bcrypt.hash(password, 12);
    await pool.execute(
      "INSERT INTO users (name, email, address, password_hash, role) VALUES (?, ?, ?, ?, 'ADMIN')",
      [name, email, address, hash]
    );
    console.log(`Administrator created: ${email}`);
  }
  await pool.end();
}

seed().catch(async error => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
