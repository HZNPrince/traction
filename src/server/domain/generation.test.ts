import { describe, expect, it } from "vitest";

import { assertCreativeTransition } from "./generation";

describe("creative transitions", () => {
  it("allows the review and draft path", () => {
    expect(() => assertCreativeTransition("GENERATED", "APPROVED")).not.toThrow();
    expect(() => assertCreativeTransition("APPROVED", "DRAFT")).not.toThrow();
    expect(() => assertCreativeTransition("DRAFT", "DRAFT")).not.toThrow();
  });

  it("prevents terminal and skipped transitions", () => {
    expect(() => assertCreativeTransition("REJECTED", "APPROVED")).toThrow();
    expect(() => assertCreativeTransition("GENERATED", "PUBLISHED")).toThrow();
    expect(() => assertCreativeTransition("SETTLED", "DRAFT")).toThrow();
  });
});
