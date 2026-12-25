const backendApiBaseUrl = (
  process.env.BACKEND_API_BASE_URL ?? "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "Request body tidak valid." },
      { status: 400 },
    );
  }

  try {
    const backendResponse = await fetch(`${backendApiBaseUrl}/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const responseBody = await backendResponse.text();

    return new Response(responseBody, {
      status: backendResponse.status,
      headers: {
        "Content-Type":
          backendResponse.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch {
    return Response.json(
      { message: "Layanan registrasi sedang tidak tersedia." },
      { status: 502 },
    );
  }
}
