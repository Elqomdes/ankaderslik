import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../app/chatgpt-auth";

export async function adminAccess() {
  const user = await getChatGPTUser();
  if (!user) return "anonymous";
  const owner = env.ANKA_ADMIN_EMAIL?.trim().toLowerCase();
  return owner && user.email.trim().toLowerCase() === owner ? "authorized" : "forbidden";
}

export const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow"
};

export async function denyNonAdmin() {
  const access = await adminAccess();
  if (access === "authorized") return null;
  return Response.json({ error: "Yönetici erişimi gerekiyor." }, {
    status: access === "anonymous" ? 401 : 403, headers: privateHeaders
  });
}
