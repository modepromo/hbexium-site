import { describe, expect, it } from "vitest";
import { canAccessAdmin } from "../../src/lib/rbac";

describe("rbac", () => {
  it("allows only ADMIN and SUPER_ADMIN roles", () => {
    expect(canAccessAdmin("ADMIN")).toBe(true);
    expect(canAccessAdmin("SUPER_ADMIN")).toBe(true);
  });

  it("denies CLIENT, STAFF and undefined roles", () => {
    expect(canAccessAdmin("CLIENT")).toBe(false);
    expect(canAccessAdmin("STAFF")).toBe(false);
    expect(canAccessAdmin(undefined)).toBe(false);
  });
});
