import { apiUrl } from "./endpoints"

export class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown
  timeoutMs?: number
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}) {
  const controller = new AbortController()
  const timeout = window.setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 6000,
  )

  try {
    const response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ApiError(`Request failed: ${response.statusText}`, response.status)
    }

    return (await response.json()) as T
  } finally {
    window.clearTimeout(timeout)
  }
}
