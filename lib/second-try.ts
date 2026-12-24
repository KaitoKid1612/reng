const SECOND_TRY_DELAY_MS = 1000;

/**
 * Reads, and reads once more after a short wait when the first try fails: a phone on the move often
 * loses one request and seldom two in a row.
 */
export async function withSecondTry<Value>(
  read: () => Promise<Value>,
  delay = SECOND_TRY_DELAY_MS,
): Promise<Value> {
  try {
    return await read();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, delay));
    return read();
  }
}
