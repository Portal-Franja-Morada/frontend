export type FeedbackApp = "web" | "admin";

export type CreateFeedbackBody = {
  app: FeedbackApp;
  mensaje: string;
  url: string;
};

export type CreateFeedbackResponse = {
  id: string;
};
