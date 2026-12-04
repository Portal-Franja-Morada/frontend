export type FeedbackApp = "web" | "admin";

export type ReporteEstado = "nuevo" | "resuelto";

export type ReporteAdmin = {
  id: string;
  userId: string | null;
  app: FeedbackApp;
  mensaje: string;
  pageUrl: string;
  userAgent: string | null;
  estado: ReporteEstado;
  createdAt: string;
  resolvedAt: string | null;
};

export type ReportesPage = {
  items: ReporteAdmin[];
  page: number;
  total: number;
};
