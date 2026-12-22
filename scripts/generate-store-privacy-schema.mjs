import { readFile, writeFile } from "node:fs/promises";

const source = process.argv.slice(2).find((arg) => arg !== "--check") || "../UppingBackend/openapi/store.json";
const contract = JSON.parse(await readFile(source, "utf8"));
const schemas = {};
function compact(schema) {
  if (!schema || typeof schema !== "object") return schema;
  const result = {};
  for (const key of ["$ref", "type", "nullable", "enum"]) if (key in schema) result[key] = schema[key];
  if (schema.properties) result.properties = Object.fromEntries(Object.entries(schema.properties).map(([key, value]) => [key, compact(value)]));
  for (const key of ["items", "additionalProperties"]) if (key in schema) result[key] = compact(schema[key]);
  for (const key of ["anyOf", "oneOf", "allOf"]) if (schema[key]) result[key] = schema[key].map(compact);
  return result;
}
function visit(schema) {
  if (!schema || typeof schema !== "object") return;
  if (schema.$ref) {
    const name = schema.$ref.split("/").at(-1);
    if (!(name in schemas)) {
      schemas[name] = compact(contract.components.schemas[name]);
      visit(schemas[name]);
    }
  }
  for (const child of Object.values(schema.properties || {})) visit(child);
  visit(schema.items);
  visit(schema.additionalProperties);
  for (const key of ["anyOf", "oneOf", "allOf"]) for (const child of schema[key] || []) visit(child);
}
const paths = {};
for (const [path, operations] of Object.entries(contract.paths)) {
  paths[path] = {};
  for (const [method, operation] of Object.entries(operations)) {
    if (!operation.responses) continue;
    paths[path][method.toUpperCase()] = {};
    for (const [status, response] of Object.entries(operation.responses)) {
      const schema = response.content?.["application/json"]?.schema;
      if (!schema) continue;
      const entry = compact(schema);
      visit(entry);
      paths[path][method.toUpperCase()][status] = entry;
    }
  }
}
const target = "src/lib/api/store-response-schema.json";
const generated = JSON.stringify({ paths, schemas }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== generated) throw new Error("Public response schema is stale. Run npm run api:generate.");
} else await writeFile(target, generated);
