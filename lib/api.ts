const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");

/** Build a same-origin API URL from the configured API base. */
export function apiUrl(path: string) {
    const normalizedPath = path
        .replace(/^\/+/, "")
        .replace(/^api\//, "");

    return `${API_BASE_URL}/${normalizedPath}`;
}

/** Shared fetch settings for browser requests to the app's API routes. */
export function apiFetch(path: string, options: RequestInit = {}) {
    const headers = new Headers(options.headers);

    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    return fetch(apiUrl(path), {
        ...options,
        headers,
        cache: options.cache ?? "no-store",
        credentials: options.credentials ?? "same-origin",
    }).then((response) => {
        const normalizedPath = path.replace(/^\/+/, "").replace(/^api\//, "");

        if (
            response.status === 401 &&
            !normalizedPath.startsWith("auth/login") &&
            typeof window !== "undefined" &&
            window.location.pathname !== "/login"
        ) {
            window.location.replace("/login");
        }

        return response;
    });
}
