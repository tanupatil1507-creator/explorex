interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetFetcher;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== "GET") return response;

    const fallbackUrl = new URL(request.url);
    fallbackUrl.pathname = "/";
    fallbackUrl.search = "";
    return env.ASSETS.fetch(new Request(fallbackUrl, request));
  },
};

export default worker;
