export type Segment = { en: string; vi: string; speaker: string; ms: number };
export type Draft = {
  title: string;
  vi: string;
  phrase: string;
  gap: string;
  meaning: string;
  right: string;
  options: string[];
  words: string[];
  media: boolean;
  video: string;
  rights: string;
  segments: Segment[];
};
export type Episode = Pick<Draft, 'title' | 'vi' | 'segments' | 'video'> & {
  key: string;
  level: string;
  edition: string;
};
export type Item = {
  key: string;
  level: string;
  version: number;
  stage: string;
  draft: Draft;
  revisions: { id: string; data: Draft; active: boolean }[];
  events: { action: string; at: string; version: number }[];
};
