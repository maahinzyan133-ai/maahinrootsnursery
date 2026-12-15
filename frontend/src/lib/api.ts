type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string>;
};

const startupRetryDelaysMs = [1000, 1000];

export async function api<T>(action: string, options: ApiOptions = {}): Promise<T> {
  const query = new URLSearchParams(options.query);
  const suffix = query.size ? `?${query}` : '';
  let body: BodyInit | undefined;
  let headers: HeadersInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body) {
    headers = { 'Content-Type': 'application/json' };
    body = JSON.stringify(options.body);
  }
  let response: Response;
  for (let retry = 0; ; retry += 1) {
    response = await fetch(`/api/${action}${suffix}`, {
      method: options.method ?? 'GET',
      credentials: 'same-origin',
      headers,
      body,
    });
    const retryDelay = startupRetryDelaysMs[retry];
    if (
      response.status !== 503 ||
      response.headers.get('X-Application-Status') !== 'starting' ||
      retryDelay === undefined
    ) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, retryDelay));
  }
  const result: unknown = await response.json();
  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result
      ? String(result.error)
      : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return result as T;
}
