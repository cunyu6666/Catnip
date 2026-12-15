import { describe, expect, it } from "vitest";
import { z } from "zod";
import { advertisedJsonSchema } from "./advertised-json-schema";

describe("advertisedJsonSchema", () => {
  it("writes a union of bare types as one type list", () => {
    const schema = advertisedJsonSchema(
      z
        .object({
          value: z.union([z.string(), z.number(), z.null()]).describe("A value"),
        })
        .strict(),
    );

    expect(schema).toEqual({
      type: "object",
      properties: {
        value: { type: ["string", "number", "null"], description: "A value" },
      },
      required: ["value"],
      additionalProperties: false,
    });
  });

  it("keeps branches that have more than a type", () => {
    const schema = advertisedJsonSchema(
      z.object({
        value: z.union([z.literal("text"), z.null()]),
      }),
    );

    expect(schema).toEqual({
      type: "object",
      properties: {
        value: { anyOf: [{ type: "string", const: "text" }, { type: "null" }] },
      },
      required: ["value"],
      additionalProperties: false,
    });
  });
});
