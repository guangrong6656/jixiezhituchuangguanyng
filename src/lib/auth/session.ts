import type { NextRequest } from "next/server";

import type { AppRole } from "./roles";
import { getUserById } from "../data/repositories";

export type SessionUser = {
  id: string;
  role: AppRole;
  classId: string;
};

export function getSessionUser(request: NextRequest): SessionUser | null {
  const userId = request.headers.get("x-demo-user-id") ?? "student-demo";
  const user = getUserById(userId);

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    role: user.role,
    classId: user.classId
  };
}
