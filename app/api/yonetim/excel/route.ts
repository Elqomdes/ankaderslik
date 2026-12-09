import { denyNonAdmin, privateHeaders } from "../../../../lib/admin";
import { localDate } from "../../../../lib/admin-records";
import { workbook } from "../../../../lib/registration-xlsx";
import { getDb } from "../../../../db";
import { applications as a } from "../../../../db/schema";
import { desc } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const denial = await denyNonAdmin(request);
  if (denial) return denial;
  const records = await getDb().select({
    firstName: a.firstName, lastName: a.lastName, nationalId: a.nationalId, grade: a.grade,
    phone: a.phone, guardianPhone: a.guardianPhone, createdAt: a.createdAt
  }).from(a).orderBy(desc(a.createdAt), desc(a.id));
  const bytes = workbook(records.map(r => [r.firstName, r.lastName, r.nationalId ?? "", r.grade, r.phone, r.guardianPhone ?? "", localDate(r.createdAt)]));
  return new Response(new Uint8Array(bytes).buffer, { headers: { ...privateHeaders,
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": 'attachment; filename="anka-derslik-basvurular.xlsx"'
  } });
}
