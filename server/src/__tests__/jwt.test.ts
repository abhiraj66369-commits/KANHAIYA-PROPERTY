import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

describe("jwt utils", () => {
  it("signs and verifies an access token round-trip", () => {
    const token = signAccessToken({ userId: "user-1", roleName: "USER", permissions: [] });
    const payload = verifyAccessToken(token);

    expect(payload.userId).toBe("user-1");
    expect(payload.roleName).toBe("USER");
  });

  it("rejects a token signed with a different secret", () => {
    const forged = jwt.sign({ userId: "attacker" }, "wrong-secret");
    expect(() => verifyAccessToken(forged)).toThrow();
  });

  it("signs and verifies a refresh token round-trip", () => {
    const token = signRefreshToken({ userId: "user-1", sessionId: "session-1" });
    const payload = verifyRefreshToken(token);

    expect(payload.userId).toBe("user-1");
    expect(payload.sessionId).toBe("session-1");
  });
});
