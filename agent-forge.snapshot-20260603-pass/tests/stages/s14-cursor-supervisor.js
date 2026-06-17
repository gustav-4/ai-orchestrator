import fs from "fs";
import path from "path";

export default function runS14() {
  const filePath = path.join(process.cwd(), "lib", "cursorSupervisor.js");
  return fs.existsSync(filePath);
}