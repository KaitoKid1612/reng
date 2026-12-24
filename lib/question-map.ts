export interface SectionGroup {
  // The part of the test; null for questions that belong to none.
  label: string | null;
  // Places of its questions in the whole set, in order.
  positions: number[];
}

/**
 * The questions of a set by the part of the test they belong to, parts in the order they first
 * appear. A practice set mixes its parts, so a part is gathered once instead of starting again at
 * every change.
 */
export function groupBySection(labels: readonly (string | null)[]): SectionGroup[] {
  const groups = new Map<string | null, number[]>();
  labels.forEach((label, position) => {
    const positions = groups.get(label);
    if (positions) {
      positions.push(position);
    } else {
      groups.set(label, [position]);
    }
  });
  return [...groups].map(([label, positions]) => ({ label, positions }));
}
