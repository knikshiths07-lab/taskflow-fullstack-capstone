const User = require("../../src/models/User");

describe("User model", () => {
  it("hashes the password before saving", async () => {
    const user = await User.create({
      name: "Alice Example",
      email: "alice@example.com",
      password: "PlainPassword123",
    });

    expect(user.password).not.toBe("PlainPassword123");

    const stored = await User.findById(user._id).select("+password");
    expect(stored.password).not.toBe("PlainPassword123");
  });

  it("comparePassword returns true for the correct password", async () => {
    const user = await User.create({
      name: "Bob Example",
      email: "bob@example.com",
      password: "CorrectHorse1",
    });

    const stored = await User.findById(user._id).select("+password");
    await expect(stored.comparePassword("CorrectHorse1")).resolves.toBe(true);
  });

  it("comparePassword returns false for an incorrect password", async () => {
    const user = await User.create({
      name: "Carol Example",
      email: "carol@example.com",
      password: "RightPassword1",
    });

    const stored = await User.findById(user._id).select("+password");
    await expect(stored.comparePassword("WrongPassword")).resolves.toBe(false);
  });

  it("toJSON never exposes the password field", async () => {
    const user = await User.create({
      name: "Dave Example",
      email: "dave@example.com",
      password: "SecretPass123",
    });

    const json = user.toJSON();
    expect(json.password).toBeUndefined();
    expect(json.id).toBeDefined();
  });

  it("rejects duplicate emails", async () => {
    await User.create({
      name: "First User",
      email: "dup@example.com",
      password: "Password123",
    });

    await expect(
      User.create({
        name: "Second User",
        email: "dup@example.com",
        password: "Password123",
      })
    ).rejects.toThrow();
  });
});
