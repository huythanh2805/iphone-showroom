const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return currencyFormatter.format(amount);
}

const CONDITION_LABELS: Record<string, string> = {
  LIKE_NEW: "Like New",
  EXCELLENT: "Excellent",
  GOOD: "Good",
  FAIR: "Fair",
};

export function formatConditionGrade(grade: string): string {
  return CONDITION_LABELS[grade] ?? grade;
}

const AVAILABILITY_LABELS: Record<string, string> = {
  IN_STOCK: "In Stock",
  RESERVED: "Reserved",
  SOLD: "Sold",
  DISCONTINUED: "Discontinued",
};

export function formatAvailability(availability: string): string {
  return AVAILABILITY_LABELS[availability] ?? availability;
}
