const ApiError = require("../../src/utils/ApiError");

describe("ApiError", () => {
  it("sets statusCode, message, and isOperational by default", () => {
    const err = new ApiError(404, "Not found");

    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("Not found");
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(Error);
  });

  it("allows isOperational to be overridden", () => {
    const err = new ApiError(500, "Boom", false);
    expect(err.isOperational).toBe(false);
  });

  it("captures a stack trace", () => {
    const err = new ApiError(400, "Bad request");
    expect(typeof err.stack).toBe("string");
    expect(err.stack.length).toBeGreaterThan(0);
  });
});
