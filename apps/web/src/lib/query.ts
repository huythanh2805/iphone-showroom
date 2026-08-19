export function toArrayParam(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function toSingleParam(value: string | string[] | undefined): string | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

/** URL uses kebab-case ("like-new"); the API's ConditionGrade enum is SCREAMING_SNAKE_CASE. */
export function conditionSlugToGrade(slug: string): string {
  return slug.toUpperCase().replace(/-/g, "_");
}
