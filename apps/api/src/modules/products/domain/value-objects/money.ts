/**
 * A non-negative whole-unit price (VND has no minor unit). Prevents a
 * negative or fractional price from ever reaching persistence.
 */
export class Money {
  private constructor(readonly amount: number) {}

  static create(amount: number): Money {
    if (!Number.isFinite(amount) || amount < 0 || !Number.isInteger(amount)) {
      throw new Error(`Invalid price: ${amount}`);
    }
    return new Money(amount);
  }

  isLessThan(other: Money): boolean {
    return this.amount < other.amount;
  }
}
