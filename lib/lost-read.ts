interface QueryResult {
  error: unknown;
  status: number;
}

/**
 * Sends a read again, once, when its answer was lost on the way: the Supabase client reports a
 * broken connection as status 0 and retries it only for GET, while a function call is a POST.
 * The read must change nothing, since the first call may have run.
 */
export async function retryLostRead<Result extends QueryResult>(
  read: () => PromiseLike<Result>,
): Promise<Result> {
  const result = await read();
  return result.error && result.status === 0 ? read() : result;
}
