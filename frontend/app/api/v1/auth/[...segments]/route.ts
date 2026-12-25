const backendApiBaseUrl = (
  process.env.BACKEND_API_BASE_URL ?? "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

const allowedMethods: Record<string, string[]> = {
  login: ["POST"],
  refresh: ["POST"],
  logout: ["POST"],
  me: ["GET"],
};

async function proxyAuthRequest(
  request: Request,
  context: { params: Promise<{ segments: string[] }> },
) {
  const { segments } = await context.params;
  if (
    segments.length !== 1 ||
    !allowedMethods[segments[0]]?.includes(request.method)
  ) {
    return Response.json(
      { message: "Endpoint tidak ditemukan." },
      { status: 404 },
    );
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json(
      { message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json(
      { message: "Cross-site request tidak diizinkan." },
      { status: 403 },
    );
  }

  const upstreamHeaders = new Headers({ Accept: "application/json" });
  const cookie = request.headers.get("cookie");
  if (cookie) upstreamHeaders.set("Cookie", cookie);

  let body: string | undefined;
  if (request.method !== "GET") {
    body = await request.text();
    const contentType = request.headers.get("content-type");
    if (contentType) upstreamHeaders.set("Content-Type", contentType);
  }

  try {
    const upstream = await fetch(`${backendApiBaseUrl}/auth/${segments[0]}`, {
      method: request.method,
      headers: upstreamHeaders,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
      "Content-Type":
        upstream.headers.get("content-type") ?? "application/json",
    });
    for (const setCookie of upstream.headers.getSetCookie()) {
      responseHeaders.append("Set-Cookie", setCookie);
    }

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { message: "Layanan autentikasi sedang tidak tersedia." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export const GET = proxyAuthRequest;
export const POST = proxyAuthRequest;
