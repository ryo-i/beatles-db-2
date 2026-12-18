import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  beatlesLoveMeDoList,
  chartStats,
  emptyAlbumList,
  emptyTrackList,
  pleasePleaseMeAlbum,
  releaseList,
  releaseSummaries,
  trackCount,
  trackDetail,
  loveMeDoRelease,
} from "../../e2e/api-mocks";

type Schema = {
  $ref?: string;
  type?: string;
  nullable?: boolean;
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
};

type OpenApi = {
  components: { schemas: Record<string, Schema> };
};

const openapi = JSON.parse(
  readFileSync(
    join(
      dirname(fileURLToPath(import.meta.url)),
      "../../../backend/openapi.json",
    ),
    "utf8",
  ),
) as OpenApi;

function resolve(schema: Schema): Schema {
  if (!schema.$ref) {
    return schema;
  }
  const name = schema.$ref.replace("#/components/schemas/", "");
  const resolved = openapi.components.schemas[name];
  if (!resolved) {
    throw new Error(`OpenAPI schema ${name} がありません`);
  }
  return resolved;
}

function assertRequired(schema: Schema, value: unknown, path: string) {
  const resolved = resolve(schema);
  if (value === null) {
    expect(resolved.nullable, `${path} は null を許す`).toBe(true);
    return;
  }
  if (resolved.type === "array") {
    expect(Array.isArray(value), path).toBe(true);
    for (const [index, item] of (value as unknown[]).entries()) {
      if (resolved.items) {
        assertRequired(resolved.items, item, `${path}[${index}]`);
      }
    }
    return;
  }
  if (!resolved.required) {
    return;
  }
  expect(value, path).toEqual(expect.any(Object));
  for (const key of resolved.required) {
    expect(value, `${path}.${key}`).toHaveProperty(key);
    const property = resolved.properties?.[key];
    if (property) {
      assertRequired(
        property,
        (value as Record<string, unknown>)[key],
        `${path}.${key}`,
      );
    }
  }
}

describe("画面 E2E のモック JSON", () => {
  it.each([
    ["TrackList", emptyTrackList],
    ["TrackList", beatlesLoveMeDoList],
    ["TrackList", emptyAlbumList],
    ["TrackReleaseSummary", loveMeDoRelease],
    ["TrackReleaseSummary", pleasePleaseMeAlbum],
    ["TrackCount", trackCount],
    ["TrackDetail", trackDetail],
    ["TrackStatsResponseDto", chartStats],
    ["ReleaseList", releaseList],
  ] as const)("%s の必須項目を満たす", (schemaName, value) => {
    assertRequired(openapi.components.schemas[schemaName], value, schemaName);
  });

  it("収録作品 API のモックも TrackReleaseSummary の必須項目を満たす", () => {
    for (const [catalogCode, value] of Object.entries(releaseSummaries)) {
      assertRequired(
        openapi.components.schemas.TrackReleaseSummary,
        value,
        catalogCode,
      );
    }
  });
});
