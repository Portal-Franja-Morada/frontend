export const studentQueryKeys = {
  historialAll: ["student", "historial"] as const,
  historial: (carrera: string) => ["student", "historial", carrera] as const,
  mapaAll: ["student", "mapa"] as const,
  mapa: (carrera: string, plan: number) =>
    ["student", "mapa", carrera, plan] as const,
  apuntes: {
    careers: ["student", "apuntes", "careers"] as const,
    plan: (carrera: string, plan: number) =>
      ["student", "apuntes", "plan", carrera, plan] as const,
  },
};
