import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { computeDecisionRecordHash } from "./decision-record-hasher.js";
import { loadSchema } from "../../lib/loadSchema.js";
import { validate } from "../../lib/validate.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMA_PATH = path.join(
  __dirname,
  "..",
  "schemas",
  "policy-decision-record.schema.json"
);

export function writeDecisionRecord(record) {
  // 1. Validate schema BEFORE hashing
  const schema = loadSchema(SCHEMA_PATH);
  validate(schema, record);

  // 2. Verify recordHash correctness
  const expectedHash = computeDecisionRecordHash(record);

  if (record.recordHash !== expectedHash) {
    throw new Error("Invalid recordHash: hash mismatch.");
  }

  // 3. Determine audit directory by date (YYYY-MM-DD)
  const date = record.createdAt.slice(0, 10);
  const auditDir = path.join(
    process.cwd(),
    ".audit",
    "policy-decisions",
    date
  );

  if (!fs.existsSync(auditDir)) {
    fs.mkdirSync(auditDir, { recursive: true });
  }

  const filePath = path.join(auditDir, `${record.recordId}.json`);

  // 4. Enforce append-only (no overwrite)
  if (fs.existsSync(filePath)) {
    throw new Error("Append-only violation: record already exists.");
  }

  // 5. Write file atomically
  fs.writeFileSync(filePath, JSON.stringify(record, null, 2), {
    flag: "wx"
  });

  // 6. Also write a flat copy for replay lookup
  const flatAuditDir = path.join(process.cwd(), ".audit", "decision-records");

  if (!fs.existsSync(flatAuditDir)) {
    fs.mkdirSync(flatAuditDir, { recursive: true });
  }

  const flatFilePath = path.join(flatAuditDir, record.recordId + ".json");

  if (fs.existsSync(flatFilePath)) {
    throw new Error("Append-only violation: flat record already exists.");
  }

  fs.writeFileSync(flatFilePath, JSON.stringify(record, null, 2), {
    flag: "wx"
  });

}