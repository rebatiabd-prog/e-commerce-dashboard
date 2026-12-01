import { Pool } from 'pg';
import * as fs from 'fs';

// Read .env directly
const envContent = fs.readFileSync('.env', 'utf8');
const match = envContent.match(/DATABASE_URL="([^"]+)"/);
const databaseUrl = match ? match[1] : process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("No DATABASE_URL found");
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
});

async function run() {
  try {
    await pool.query(`
      DO $$ BEGIN
        CREATE TYPE "PaymentMethod" AS ENUM ('CARD', 'CASH_ON_DELIVERY');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'CARD';
    `);
    console.log("MIGRATION_SUCCESS");
  } catch (err) {
    console.error("Migration error:", err);
  } finally {
    await pool.end();
  }
}

run();
