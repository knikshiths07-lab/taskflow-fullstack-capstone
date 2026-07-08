const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} = require("../../src/utils/jwt");

describe("JWT utils", () => {
  const fakeUserId = "60f7c2b5c9e77c001c8e4f3a";

  it("generates an access token that can be verified", () => {
    const token = generateAccessToken(fakeUserId);
    expect(typeof token).toBe("string");

    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe(fakeUserId);
    expect(decoded.type).toBe("access");
  });

  it("generates a refresh token that can be verified", () => {
    const token = generateRefreshToken(fakeUserId);
    const decoded = verifyRefreshToken(token);

    expect(decoded.sub).toBe(fakeUserId);
    expect(decoded.type).toBe("refresh");
  });

  it("throws when verifying a tampered access token", () => {
    const token = generateAccessToken(fakeUserId);
    const tampered = token.slice(0, -2) + "xx";

    expect(() => verifyAccessToken(tampered)).toThrow();
  });

  it("does not verify an access token as a refresh token", () => {
    const token = generateAccessToken(fakeUserId);
    expect(() => verifyRefreshToken(token)).toThrow();
  });
});
