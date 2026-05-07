export type AppRole = "student" | "group_leader" | "teacher";

export const teacherOnlyPrefixes = ["/teacher"];

export function canAccessPath(role: AppRole, pathname: string) {
  if (teacherOnlyPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return role === "teacher";
  }

  return true;
}
