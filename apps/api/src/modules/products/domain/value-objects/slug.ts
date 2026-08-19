const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * A validated URL-safe product/variant slug. Constructing one guarantees the
 * value is already in the shape the public routes and SEO metadata require —
 * callers never need to re-check the format downstream.
 */
export class Slug {
  private constructor(readonly value: string) {}

  static create(raw: string): Slug {
    const normalized = raw.trim().toLowerCase();
    if (!SLUG_PATTERN.test(normalized)) {
      throw new Error(`Invalid slug: "${raw}"`);
    }
    return new Slug(normalized);
  }

  static fromName(name: string): Slug {
    const normalized = name
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return Slug.create(normalized || "item");
  }

  toString(): string {
    return this.value;
  }
}
