export const Role = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  EDITOR: "EDITOR",
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const ConditionGrade = {
  LIKE_NEW: "LIKE_NEW",
  EXCELLENT: "EXCELLENT",
  GOOD: "GOOD",
  FAIR: "FAIR",
} as const;
export type ConditionGrade = (typeof ConditionGrade)[keyof typeof ConditionGrade];

export const Availability = {
  IN_STOCK: "IN_STOCK",
  RESERVED: "RESERVED",
  SOLD: "SOLD",
  DISCONTINUED: "DISCONTINUED",
} as const;
export type Availability = (typeof Availability)[keyof typeof Availability];

export const ConditionGradeLabel: Record<ConditionGrade, string> = {
  LIKE_NEW: "Like New",
  EXCELLENT: "Excellent",
  GOOD: "Good",
  FAIR: "Fair",
};

export const AvailabilityLabel: Record<Availability, string> = {
  IN_STOCK: "In Stock",
  RESERVED: "Reserved",
  SOLD: "Sold",
  DISCONTINUED: "Discontinued",
};
