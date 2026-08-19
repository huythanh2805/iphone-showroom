import { Slug } from "./slug";

describe("Slug", () => {
  it("accepts an already-valid slug", () => {
    expect(Slug.create("iphone-15-pro-256gb-blue").toString()).toBe(
      "iphone-15-pro-256gb-blue",
    );
  });

  it("rejects uppercase or spaced input", () => {
    expect(() => Slug.create("iPhone 15 Pro")).toThrow();
  });

  it("derives a valid slug from a product name", () => {
    expect(Slug.fromName("iPhone 15 Pro Max").toString()).toBe(
      "iphone-15-pro-max",
    );
  });

  it("strips diacritics when deriving from name", () => {
    expect(Slug.fromName("Cửa hàng iPhone").toString()).toBe("cua-hang-iphone");
  });
});
