/** Build an upstream URL from the server-only BACKEND_API_URL setting. */
export function backendApiUrl(path: string) {
    const baseUrl = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

    if (!baseUrl) {
        throw new Error("BACKEND_API_URL is not configured");
    }

    return `${baseUrl}/${path.replace(/^\/+/, "")}`;
}
