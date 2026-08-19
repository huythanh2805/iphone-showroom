/**
 * Domain-level condition vocabulary. Deliberately not imported from
 * @prisma/client — the domain layer must not depend on the persistence
 * technology. The infrastructure mapper is the single place these literals
 * are reconciled with the Prisma enum of the same name/values.
 */
export const CONDITION_GRADES = [
  "LIKE_NEW",
  "EXCELLENT",
  "GOOD",
  "FAIR",
] as const;
export type ConditionGrade = (typeof CONDITION_GRADES)[number];

export function isConditionGrade(value: string): value is ConditionGrade {
  return (CONDITION_GRADES as readonly string[]).includes(value);
}
