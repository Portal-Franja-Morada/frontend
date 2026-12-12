import type { FeedbackApp } from "./reportes";

export type CreateFeedbackBody = {
  app: FeedbackApp;
  mensaje: string;
  url: string;
};

export type CreateFeedbackResponse = {
  id: string;
};
