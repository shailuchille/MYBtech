import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  legacyKeys: readonly string[] = [],
  normalize?: (value: unknown) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const parse = (raw: string): T => {
      const parsed: unknown = JSON.parse(raw);
      return normalize ? normalize(parsed) : (parsed as T);
    };
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) return parse(stored);
      for (const legacyKey of legacyKeys) {
        const legacy = window.localStorage.getItem(legacyKey);
        if (legacy !== null) {
          const parsed = parse(legacy);
          window.localStorage.setItem(key, JSON.stringify(parsed));
          return parsed;
        }
      }
      return initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be unavailable (private mode / quota); the UI still works in memory.
    }
  }, [key, value]);

  return [value, setValue];
}
