function checkType(value, type) {
  if (type === "string") return typeof value === "string";
  if (type === "number") return typeof value === "number" && !Number.isNaN(value);
  if (type === "boolean") return typeof value === "boolean";
  if (type === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
  if (type === "array") return Array.isArray(value);
  return false;
}

function validateValue(value, schema, path = "$") {
  const errors = [];

  if (schema.type !== undefined && !checkType(value, schema.type)) {
    errors.push(`${path}: expected type ${schema.type}`);
    return errors;
  }

  if (schema.type === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: minLength ${schema.minLength}`);
    }
  }

  if (schema.type === "array" && schema.items) {
    value.forEach((item, index) => {
      errors.push(...validateValue(item, schema.items, `${path}[${index}]`));
    });
  }

  if (schema.type === "object") {
    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in value)) {
          errors.push(`${path}: missing required property "${key}"`);
        }
      }
    }

    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (key in value) {
          errors.push(...validateValue(value[key], propSchema, `${path}.${key}`));
        }
      }
    }

    if (schema.additionalProperties === false) {
      const allowed = new Set([
        ...(schema.required || []),
        ...Object.keys(schema.properties || {})
      ]);
      for (const key of Object.keys(value)) {
        if (!allowed.has(key)) {
          errors.push(`${path}: additional property "${key}" not allowed`);
        }
      }
    }
  }

  return errors;
}

export function validateAgainstSchema(schema, data) {
  const errors = validateValue(data, schema);
  if (errors.length === 0) {
    return { valid: true };
  }
  return { valid: false, errors };
}

export class ValidationError extends Error {
  constructor(message, errors = []) {
    super(message);
    this.name = "ValidationError";
    this.errors = errors;
  }
}


export function validate(schema, data) {
  const result = validateAgainstSchema(schema, data);

  if (!result.valid) {
    throw new ValidationError("Schema validation failed", result.errors || []);
  }

  return true;
}
