import { submit } from "@/lib/mail";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 16384) return new Response(null, { status: 422 });
  const form = await request.formData().catch(() => new FormData());
  const result = await submit(form, request.headers);
  return Response.json({ errors: result.errors }, {
    status: result.status, headers: { "Cache-Control": "no-store" },
  });
}
