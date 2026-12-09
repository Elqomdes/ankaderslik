import { denyNonAdmin, privateHeaders } from "../../../../lib/admin";
import { localDate, pageSize, registrationBatch, registrationCount } from "../../../../lib/admin-records";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const denial = await denyNonAdmin(request);
  if (denial) return denial;
  const requested = Number(new URL(request.url).searchParams.get("sayfa") || 1);
  const total = await registrationCount();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, pages)) : 1;
  const rows = await registrationBatch(pageSize, (page - 1) * pageSize);
  return Response.json({ total, page, pages, rows: rows.map(row => ({
    ...row, nationalId: row.nationalId ? "•••••••" + row.nationalId.slice(-4) : null,
    createdAt: localDate(row.createdAt)
  })) }, { headers: privateHeaders });
}
