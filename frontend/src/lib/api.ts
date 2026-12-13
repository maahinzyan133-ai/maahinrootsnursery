type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string>;
};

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
  const response = await fetch(`/api/${action}${suffix}`, {
    method: options.method ?? 'GET',
    credentials: 'same-origin',
    headers,
    body,
  });
  const result: unknown = await response.json();
  if (!response.ok) {
    const message = typeof result === 'object' && result !== null && 'error' in result
      ? String(result.error)
      : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return result as T;
}
