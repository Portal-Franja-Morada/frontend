export type AgendaEvent = {
  slug: string;
  day: string;
  month: string;
  title: string;
  time: string;
  location: string;
  href: string;
  image: string;
  imageAlt: string;
};

export type NewsItem = {
  slug: string;
  category: string;
  title: string;
  image: string;
  imageAlt: string;
  href: string;
};

export type EventListItem = {
  slug: string;
  day: string;
  monthYear: string;
  title: string;
  time: string;
  /** El fin cae en otro día (hora de Argentina): se aclara aparte del rango. */
  endsNextDay: boolean;
  location: string;
  href: string;
  inicio: string;
  image: string;
  imageAlt: string;
};

export type HomeViewModel = {
  events: AgendaEvent[];
  news: NewsItem[];
};
