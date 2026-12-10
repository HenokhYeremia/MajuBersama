import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL belum tersedia.");
}

const sql = neon(process.env.DATABASE_URL);
const apply = process.argv.includes("--apply");

if (apply) {
  const source = await readFile(new URL("../db.sql", import.meta.url), "utf8");
  const statements = source.split(";").map((value) => value.trim()).filter(Boolean);
  for (const statement of statements) {
    await sql.query(statement);
  }
  console.log(`Applied ${statements.length} schema statements.`);
}

const rows = await sql.query(
  "select table_name, count(*)::int as column_count from information_schema.columns where table_schema = 'public' and table_name in ('categories', 'products', 'project_gallery', 'testimonials', 'brands', 'store_profile') group by table_name order by table_name",
);
console.log(JSON.stringify(rows));
