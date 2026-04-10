export interface FetchOptions {
  host?: string;
  timeout?: number;
}

interface HttpErrorPayload {
  code: number;
  message: string;
  status?: number;
}

const parseErrorBody = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

export const createFetcher = (options: FetchOptions = {}) => {
  const host = options.host ?? "http://localhost:30000";
  const timeout = options.timeout ?? 60_000;

  return async function fetcher<T = unknown>(
    method: "GET" | "POST",
    path: string,
    data?: any,
  ): Promise<T> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    const res = await fetch(`${host}/${path}`, {
      method,
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        // "Content-Type": "text/plain",
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    }).catch((e) => {
      clearTimeout(id);
      throw new Error(`Network error: ${e}`);
    });

    clearTimeout(id);

    if (!res.ok) {
      const errText = await res.text();
      const parsedError = parseErrorBody(errText);

      if (parsedError && typeof parsedError === "object") {
        throw parsedError;
      }

      const httpError: HttpErrorPayload = {
        code: res.status,
        message: errText,
        status: res.status,
      };

      throw httpError;
    }

    const result = await res.json();
    return result;
  };
};
