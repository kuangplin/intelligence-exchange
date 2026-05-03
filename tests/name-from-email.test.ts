import { describe, expect, it } from "vitest";
import { displayNameFromEmail, initialsFromDisplayName } from "../apps/web/app/name-from-email";

describe("displayNameFromEmail", () => {
  it("converts a dotted work email into a friendly display name", () => {
    expect(displayNameFromEmail("kuang.lin@macys.com")).toBe("Kuang Lin");
  });

  it("falls back to a neutral label when no local part is available", () => {
    expect(displayNameFromEmail("   ")).toBe("Partner");
  });
});

describe("initialsFromDisplayName", () => {
  it("derives initials from a display name", () => {
    expect(initialsFromDisplayName("Kuang Lin")).toBe("KL");
  });
});
