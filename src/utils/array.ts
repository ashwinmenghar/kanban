/** Immutably move an item within an array from one index to another. */
export function arrayMove<T>(array: readonly T[], from: number, to: number): T[] {
  const next = array.slice();
  const startIndex = from < 0 ? next.length + from : from;
  if (startIndex >= 0 && startIndex < next.length) {
    const endIndex = to < 0 ? next.length + to : to;
    const [item] = next.splice(from, 1);
    next.splice(endIndex, 0, item as T);
  }
  return next;
}

/** Stable sort that doesn't mutate the input. */
export function sortBy<T>(array: readonly T[], compare: (a: T, b: T) => number): T[] {
  return array.slice().sort(compare);
}

export function groupBy<T, K extends string | number>(
  array: readonly T[],
  key: (item: T) => K,
): Record<K, T[]> {
  return array.reduce(
    (acc, item) => {
      const k = key(item);
      (acc[k] ??= []).push(item);
      return acc;
    },
    {} as Record<K, T[]>,
  );
}
