import { config } from "dotenv";
config();
import { db } from "../src/lib/db.ts";

async function main() {
  try {
    const count = await db.product.count();
    console.log("SUCCESS! Product count:", count);
  } catch (err) {
    console.error("FAIL:", err);
  } finally {
    process.exit(0);
  }
}

main();
