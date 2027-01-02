export type AdminListFilters = {
  page: number;
  q: string;
  estado: string | null;
};

export const adminQueryKeys = {
  posts: {
    all: ["admin", "posts"] as const,
    lists: ["admin", "posts", "list"] as const,
    list: (filters: AdminListFilters) =>
      ["admin", "posts", "list", filters] as const,
    stats: ["admin", "posts", "stats"] as const,
  },
  events: {
    all: ["admin", "events"] as const,
    lists: ["admin", "events", "list"] as const,
    list: (filters: AdminListFilters) =>
      ["admin", "events", "list", filters] as const,
    stats: ["admin", "events", "stats"] as const,
    calendar: (year: number, month: number) =>
      ["admin", "events", "calendar", year, month] as const,
  },
  pending: ["admin", "pending"] as const,
  reportes: {
    nuevos: ["admin", "reportes", "nuevos"] as const,
  },
  apuntes: {
    careers: ["admin", "apuntes", "careers"] as const,
    plan: (carrera: string, plan: number) =>
      ["admin", "apuntes", "plan", carrera, plan] as const,
  },
};
