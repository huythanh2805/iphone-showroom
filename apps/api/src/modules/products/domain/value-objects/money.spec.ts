import { Money } from "./money";

describe("Money", () => {
  it("accepts a non-negative integer amount", () => {
    expect(Money.create(24_990_000).amount).toBe(24_990_000);
  });

  it("rejects negative amounts", () => {
    expect(() => Money.create(-1)).toThrow();
  });

  it("rejects fractional amounts", () => {
    expect(() => Money.create(1.5)).toThrow();
  });
});
