import type { StudentCareer } from "../types/auth";
import { isNetworkError } from "./api";
import type { CareerAssignment } from "./careers-api";

export function toAssignments(carreras: StudentCareer[]): CareerAssignment[] {
  return carreras.map((c) => ({
    carrera: c.slug,
    ...(c.anioPlan !== null ? { anioPlan: c.anioPlan } : {}),
  }));
}

export function canRemoveCareer(serverCareers: StudentCareer[]): boolean {
  return serverCareers.length > 1;
}

export function assignmentsForRemove(
  serverCareers: StudentCareer[],
  slug: string,
): CareerAssignment[] | null {
  if (!canRemoveCareer(serverCareers)) return null;
  const remaining = serverCareers.filter((c) => c.slug !== slug);
  if (remaining.length === 0) return null;
  return toAssignments(remaining);
}

export function resolveRemoveRequest(
  serverCareers: StudentCareer[],
  slug: string,
): StudentCareer | null {
  if (!canRemoveCareer(serverCareers)) return null;
  return serverCareers.find((c) => c.slug === slug) ?? null;
}

export function clearRemoveErrorForSlug(
  removeErrors: Record<string, string>,
  slug: string,
): Record<string, string> {
  if (!(slug in removeErrors)) return removeErrors;
  const next = { ...removeErrors };
  delete next[slug];
  return next;
}

export function setRemoveErrorForSlug(
  removeErrors: Record<string, string>,
  slug: string,
  message: string,
): Record<string, string> {
  return { ...removeErrors, [slug]: message };
}

export function canCancelRemove(removingSlug: string | null): boolean {
  return removingSlug === null;
}

export function formatRemoveError(error: unknown): string {
  if (isNetworkError(error)) {
    return "No pudimos quitar la carrera. Probá de nuevo.";
  }
  if (error instanceof Error) return error.message;
  return "No pudimos quitar la carrera. Probá de nuevo.";
}

export function draftAfterServerRefresh(
  serverCareers: StudentCareer[],
): StudentCareer[] {
  return serverCareers;
}

export type RemoveCareerRefresh = (options?: {
  silent?: boolean;
}) => Promise<void>;

export type ExecuteRemoveCareerResult =
  | { status: "skipped" }
  | { status: "dev_removed"; slug: string }
  | { status: "removed"; slug: string }
  | { status: "failed"; slug: string; error: string };

export async function executeRemoveCareer(params: {
  careerToRemove: StudentCareer | null;
  serverCareers: StudentCareer[];
  devMode: boolean;
  updateStudentCareers: (carreras: CareerAssignment[]) => Promise<void>;
  refresh: RemoveCareerRefresh;
}): Promise<ExecuteRemoveCareerResult> {
  const {
    careerToRemove,
    serverCareers,
    devMode,
    updateStudentCareers,
    refresh,
  } = params;

  if (!careerToRemove) return { status: "skipped" };

  const assignments = assignmentsForRemove(serverCareers, careerToRemove.slug);
  if (!assignments) return { status: "skipped" };

  const { slug } = careerToRemove;

  if (devMode) {
    return { status: "dev_removed", slug };
  }

  try {
    await updateStudentCareers(assignments);
    await refresh({ silent: true });
    return { status: "removed", slug };
  } catch (error) {
    return {
      status: "failed",
      slug,
      error: formatRemoveError(error),
    };
  }
}
