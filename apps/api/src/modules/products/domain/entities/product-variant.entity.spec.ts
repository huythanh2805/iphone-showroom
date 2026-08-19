import { ProductVariant } from "./product-variant.entity";

function buildVariant() {
  return ProductVariant.create({
    id: "variant-1",
    productId: "product-1",
    productSlug: "iphone-15-pro",
    color: "Natural Titanium",
    storageGb: 256,
    conditionGrade: "LIKE_NEW",
    batteryHealthPct: 96,
    price: 24_990_000,
  });
}

describe("ProductVariant", () => {
  it("cannot be published without at least one image", () => {
    const variant = buildVariant();
    expect(variant.canPublish()).toBe(false);
    expect(() => variant.setPublished(true)).toThrow();
  });

  it("can be published once it has an image", () => {
    const variant = buildVariant();
    const props = variant.toProps();
    const withImage = ProductVariant.reconstruct({
      ...props,
      images: [
        {
          id: "img-1",
          mediaId: "media-1",
          url: "https://example.com/a.jpg",
          altText: null,
          isPrimary: true,
          sortOrder: 0,
        },
      ],
    });

    expect(withImage.canPublish()).toBe(true);
    expect(() => withImage.setPublished(true)).not.toThrow();
    expect(withImage.isPublished).toBe(true);
  });

  it("rejects an out-of-range battery health", () => {
    expect(() =>
      ProductVariant.create({
        id: "variant-2",
        productId: "product-1",
        productSlug: "iphone-15-pro",
        color: "Blue",
        storageGb: 128,
        conditionGrade: "GOOD",
        batteryHealthPct: 150,
        price: 20_000_000,
      }),
    ).toThrow();
  });

  it("derives a slug from the product slug, storage, and color", () => {
    const variant = buildVariant();
    expect(variant.toProps().slug.toString()).toBe(
      "iphone-15-pro-256gb-natural-titanium",
    );
  });
});
