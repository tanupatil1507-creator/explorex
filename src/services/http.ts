import { z } from "zod";

const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (configuredBase || "/api/v1").replace(/\/$/, "");

const errorSchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
  detail: z.string().optional(),
  retryable: z.boolean().optional(),
});

function readCookie(name: string): string | undefined {
  const prefix = `${encodeURIComponent(name)}=`;
  return document.cookie.split("; ").find((item) => item.startsWith(prefix))?.slice(prefix.length);
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code = "api_error",
    readonly retryable = false,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
  timeoutMs = 30_000,
): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const method = (init?.method || "GET").toUpperCase();
    const csrf = !["GET", "HEAD", "OPTIONS"].includes(method) ? readCookie("explorex_csrf") : undefined;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(csrf ? { "X-CSRF-Token": decodeURIComponent(csrf) } : {}), ...init?.headers },
      signal: init?.signal ?? controller.signal,
    });
    if (!response.ok) {
      const body = errorSchema.safeParse(await response.json().catch(() => ({})));
      throw new ApiError(
        body.success && (body.data.message || body.data.detail) ? (body.data.message || body.data.detail)! : `Request failed (${response.status})`,
        response.status,
        body.success ? body.data.code : undefined,
        body.success ? body.data.retryable : undefined,
      );
    }
    if (response.status === 204) return schema.parse(undefined);
    return schema.parse(await response.json());
  } catch (error) {
    if (error instanceof ApiError || error instanceof z.ZodError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The travel service took too long to respond.", 408, "timeout", true);
    }
    throw new ApiError("The travel service is currently unreachable.", 0, "network_error", true);
  } finally {
    window.clearTimeout(timeout);
  }
}

export function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}
