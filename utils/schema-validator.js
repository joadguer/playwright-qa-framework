const Ajv = require('ajv');

const ajv = new Ajv({ allErrors: true });

/**
 * Validates `data` against a JSON Schema and throws a readable error listing
 * every violation, so a failing contract test explains itself in the report.
 */
const expectToMatchSchema = (data, schema) => {
  const validate = ajv.compile(schema);
  if (!validate(data)) {
    const details = validate.errors
      .map((error) => `  - ${error.instancePath || '(root)'} ${error.message}`)
      .join('\n');
    throw new Error(`Response does not match schema:\n${details}`);
  }
};

module.exports = { expectToMatchSchema };
