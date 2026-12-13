import { useCallback, useEffect, useMemo, useState } from "react";
import { isNetworkError } from "../lib/api";
import { updateStudentCareers } from "../lib/careers-api";
import {
  canCancelRemove,
  canRemoveCareer,
  clearRemoveErrorForSlug,
  executeRemoveCareer,
  resolveRemoveRequest,
  setRemoveErrorForSlug,
  toAssignments,
} from "../lib/mis-carreras-logic";
import { readMisCarrerasDevState } from "../lib/mis-carreras-dev-state";
import type { MeResponse, StudentCareer } from "../types/auth";

export const MAX_STUDENT_CAREERS = 4;

const DEMO_CAREERS: StudentCareer[] = [
  { slug: "contador", nombre: "Contador Público", anioPlan: 2026 },
  {
    slug: "administracion",
    nombre: "Licenciatura en Administración",
    anioPlan: 2018,
  },
];

const DEMO_FOUR: StudentCareer[] = [
  { slug: "contador", nombre: "Carrera de ejemplo 1", anioPlan: 2026 },
  { slug: "administracion", nombre: "Carrera de ejemplo 2", anioPlan: 2018 },
  { slug: "economia", nombre: "Carrera de ejemplo 3", anioPlan: 2026 },
  { slug: "comercio-exterior", nombre: "Carrera de ejemplo 4", anioPlan: 2018 },
];

function careersFromUser(user: MeResponse | null): StudentCareer[] {
  return user?.perfil?.carreras ?? [];
}

export function useMisCarrerasPage(user: MeResponse | null) {
  const devState = useMemo(
    () => (import.meta.env.DEV ? readMisCarrerasDevState() : null),
    [],
  );

  const serverCareers = useMemo(() => {
    if (devState === "limite-4") return DEMO_FOUR;
    if (devState) return DEMO_CAREERS;
    return careersFromUser(user);
  }, [devState, user]);

  const [draft, setDraft] = useState<StudentCareer[]>(serverCareers);
  const loadState = useMemo<"loading" | "ready" | "error">(() => {
    if (devState === "cargando") return "loading";
    if (devState === "error") return "error";
    return "ready";
  }, [devState]);
  const [savedBanner, setSavedBanner] = useState(devState === "guardado-ok");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [careerToRemove, setCareerToRemove] = useState<StudentCareer | null>(
    null,
  );
  const [removingSlug, setRemovingSlug] = useState<string | null>(null);
  const [removeErrors, setRemoveErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDraft(serverCareers);
  }, [serverCareers]);

  const dirty = useMemo(() => {
    if (draft.length !== serverCareers.length) return true;
    return draft.some((c, i) => {
      const orig = serverCareers[i];
      return !orig || orig.slug !== c.slug || orig.anioPlan !== c.anioPlan;
    });
  }, [draft, serverCareers]);

  const atLimit = draft.length >= MAX_STUDENT_CAREERS;
  const removeAllowed = canRemoveCareer(serverCareers);

  const requestRemoveCareer = useCallback(
    (slug: string) => {
      const career = resolveRemoveRequest(serverCareers, slug);
      if (!career) return;
      setCareerToRemove(career);
      setRemoveErrors((prev) => clearRemoveErrorForSlug(prev, slug));
    },
    [serverCareers],
  );

  const cancelRemoveCareer = useCallback(() => {
    if (!canCancelRemove(removingSlug)) return;
    setCareerToRemove(null);
  }, [removingSlug]);

  const confirmRemoveCareer = useCallback(
    async (refresh: (options?: { silent?: boolean }) => Promise<void>) => {
      if (!careerToRemove) return;
      const { slug } = careerToRemove;

      setRemovingSlug(slug);
      setRemoveErrors((prev) => clearRemoveErrorForSlug(prev, slug));

      const result = await executeRemoveCareer({
        careerToRemove,
        serverCareers,
        devMode: Boolean(devState),
        updateStudentCareers,
        refresh,
      });

      if (result.status === "dev_removed") {
        setDraft((prev) => prev.filter((c) => c.slug !== slug));
        setCareerToRemove(null);
      } else if (result.status === "removed") {
        setCareerToRemove(null);
      } else if (result.status === "failed") {
        setRemoveErrors((prev) =>
          setRemoveErrorForSlug(prev, slug, result.error),
        );
      }

      setRemovingSlug(null);
    },
    [careerToRemove, devState, serverCareers],
  );

  const save = useCallback(
    async (refresh: (options?: { silent?: boolean }) => Promise<void>) => {
      if (devState) {
        if (draft.length === 0) {
          setSaveError("Tenés que conservar al menos una carrera.");
          return;
        }
        setSavedBanner(true);
        return;
      }
      if (draft.length === 0) {
        setSaveError("Tenés que conservar al menos una carrera.");
        return;
      }
      if (!dirty) return;

      setSaving(true);
      setSaveError(null);
      try {
        await updateStudentCareers(toAssignments(draft));
        setSavedBanner(true);
        await refresh({ silent: true });
      } catch (error) {
        if (isNetworkError(error)) {
          setSaveError("No pudimos guardar. Probá de nuevo.");
        } else if (error instanceof Error) {
          setSaveError(error.message);
        } else {
          setSaveError("No pudimos guardar. Probá de nuevo.");
        }
      } finally {
        setSaving(false);
      }
    },
    [devState, draft, dirty],
  );

  return {
    devState,
    loadState,
    draft,
    serverCareers,
    atLimit,
    dirty,
    savedBanner,
    dismissSavedBanner: () => setSavedBanner(false),
    saving,
    saveError,
    canRemoveCareer: removeAllowed,
    careerToRemove,
    requestRemoveCareer,
    cancelRemoveCareer,
    confirmRemoveCareer,
    removingSlug,
    removeErrors,
    save,
    showUnverifiedAdd: devState === "agregar-sin-verificar",
  };
}
