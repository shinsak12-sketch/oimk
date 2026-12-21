// db/migrations 의 SQL 파일을 이름순으로 한 번씩 적용함
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    // 배포 환경에 DB가 아직 연결되지 않았으면 건너뜀(--optional)
    if (process.argv.includes("--optional")) return console.log("DATABASE_URL 이 없어 건너뜀");
    throw new Error("DATABASE_URL 이 없습니다");
  }
  const client = new Client({ connectionString: url });
  await client.connect();
  await client.query(
    "CREATE TABLE IF NOT EXISTS _migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const dir = join(process.cwd(), "db", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const done = await client.query("SELECT 1 FROM _migrations WHERE name = $1", [file]);
    if (done.rowCount) continue;
    const sql = readFileSync(join(dir, file), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO _migrations (name) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log("적용:", file);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
  await client.end();
  console.log("완료");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
