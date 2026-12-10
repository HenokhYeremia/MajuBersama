export type ApiResult<T> = {
  data: T | null;
  error: { message: string } | null;
};

export async function apiRequest<T>(
  resource: string,
  options: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown } = {},
): Promise<ApiResult<T>> {
  try {
    const [resourceName, query = ""] = resource.split("&", 2);
    const suffix = query ? `&${query}` : "";
    const endpoint = resourceName === "upload" ? "/api/upload" : `/api?resource=${encodeURIComponent(resourceName)}${suffix}`;
    const response = await fetch(endpoint, {
      method: options.method ?? "GET",
      credentials: "same-origin",
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const payload = await response.json() as { data?: T; error?: { message?: string } };

    if (!response.ok) {
      return { data: null, error: { message: payload.error?.message ?? "Permintaan gagal." } };
    }

    return { data: payload.data ?? null, error: null };
  } catch {
    return { data: null, error: { message: "Server tidak dapat dihubungi." } };
  }
}
