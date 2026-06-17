import fs from "fs";

function validateSchemaIntegrity(schemaPath) {

  if (!fs.existsSync(schemaPath)) {
    return { valid: false, reason: "Schema-Datei fehlt." };
  }

  try {
    const content = fs.readFileSync(schemaPath, "utf8");
    const parsed = JSON.parse(content);

    if (!parsed.type || parsed.type !== "object") {
      return { valid: false, reason: "Schema ungültig strukturiert." };
    }

    return { valid: true };

  } catch (error) {
    return { valid: false, reason: "Schema-Datei nicht parsebar." };
  }
}

export {
  validateSchemaIntegrity
};