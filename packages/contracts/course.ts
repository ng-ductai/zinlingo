export type Step = { key: string; requires: string[] };
export type Chapter = { title: string; lessons: Step[] };
export type Course = {
  id: string;
  locale: string;
  slug: string;
  title: string;
  revision: number;
  chapters: Chapter[];
};
export type Pathway = Course & {
  enrolled: boolean;
  completed: string[];
  locked: string[];
  total: number;
};
