export const options = {
  language: ['vi', 'en'],
  theme: ['system', 'light', 'dark'],
  voice: ['en-US', 'en-GB', 'en-AU'],
  repeats: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  pause: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  difficulty: [0, 1, 2, 3],
  rate: [0.5, 0.75, 0.85, 1, 1.25, 1.5, 1.75, 2],
  interval: [15, 30, 60, 120],
  ipa: [true, false],
  reverse: [false, true],
  colors: [true, false],
  largeText: [false, true],
  reduceMotion: [false, true],
} as const;
export type Key = keyof typeof options;
export type Preferences = { [K in Key]: (typeof options)[K][number] };
export const defaults: Preferences = {
  language: 'vi',
  theme: 'system',
  voice: 'en-US',
  repeats: 1,
  pause: 1,
  difficulty: 0,
  rate: 0.85,
  interval: 60,
  ipa: true,
  reverse: false,
  colors: true,
  largeText: false,
  reduceMotion: false,
};
export const keys = Object.keys(options) as Key[];
export type Policy = { values: Partial<Preferences>; locked: Key[] };
export type Snapshot = {
  effective: Preferences;
  locked: Key[];
  values: Partial<Preferences>;
  version: number;
};
export function valid(k: string, value: unknown): k is Key {
  return (
    Object.hasOwn(options, k) && (options[k as Key] as readonly unknown[]).includes(value)
  );
}
export function resolveSettings(...layers: Policy[]) {
  const effective = { ...defaults },
    locked = new Set<Key>();
  for (const layer of layers) {
    for (const [key, value] of Object.entries(layer.values)) {
      if (valid(key, value) && !locked.has(key))
        Object.assign(effective, { [key]: value });
    }
    for (const key of layer.locked) if (keys.includes(key)) locked.add(key);
  }
  return { effective, locked: [...locked] };
}
