const origin = "https://anka-derslik.mabgametr.chatgpt.site";
const cookieName = "__Host-anka-yonetim";

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "private, no-store, max-age=0");
  response.setHeader("X-Content-Type-Options", "nosniff");
  const incoming = new URL(request.url, "https://ankaderslik.vercel.app");
  const route = incoming.pathname.split("/").filter(Boolean).pop();
  const sayfa = incoming.searchParams.get("sayfa");
  if (!["oturum", "basvurular", "excel"].includes(route)) return response.status(404).end();
  const post = request.method === "POST";
  if (request.method !== "GET" && !(post && route === "oturum")) return response.status(405).end();

  if (post && (request.headers["content-type"]?.split(";")[0] !== "application/json" ||
      request.headers["sec-fetch-site"] === "cross-site")) return response.status(403).end();
  const headers = new Headers();
  const session = (request.headers.cookie || "").split(";").map(s => s.trim())
    .find(pair => pair.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  if (session && /^[a-f0-9]{64}$/.test(session)) headers.set("X-Anka-Session", session);
  const url = new URL("/api/yonetim/" + route, origin);
  if (route === "basvurular" && typeof sayfa === "string") url.searchParams.set("sayfa", sayfa);
  if (post) headers.set("Content-Type", "application/json");

  try {
    const upstream = await fetch(url, {
      method: request.method, headers, redirect: "error",
      body: post ? (typeof request.body === "string" ? request.body : JSON.stringify(request.body)) : undefined
    });
    if (route === "oturum" && post) {
      const cookie = upstream.headers.getSetCookie().find(value => value.startsWith(cookieName + "="));
      if (cookie) response.setHeader("Set-Cookie", cookie);
    }
    for (const name of ["Content-Type", "Content-Disposition"]) {
      const value = upstream.headers.get(name);
      if (value) response.setHeader(name, value);
    }
    return response.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
  } catch {
    return response.status(502).json({error:"Yönetim servisine ulaşılamadı. Lütfen tekrar deneyin."});
  }
}
