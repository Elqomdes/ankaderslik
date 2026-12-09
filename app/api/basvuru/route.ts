import { getDb } from "../../../db";
import { applications } from "../../../db/schema";
import { readApplication } from "../../../lib/application";
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return Response.json({ error: "Form bilgilerini kontrol edin." }, { status: 400 });
  }
  const { fields, errors } = readApplication(data as Record<string, unknown>);
  const [error] = Object.values(errors);
  if (error) return Response.json({ error }, { status: 400 });
  const { firstName, lastName, grade, nationalId, studentPhone, guardianPhone } = fields;
  const signatureInput = [firstName, lastName, grade, nationalId, studentPhone, guardianPhone]
    .map(value => value.toLocaleLowerCase("tr")).join("|");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signatureInput));
  const signature = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  try {
    await getDb().insert(applications).values({
      id: crypto.randomUUID(), signature, firstName, lastName, grade, nationalId,
      phone: "0" + studentPhone, guardianPhone: "0" + guardianPhone
    }).onConflictDoNothing({ target: applications.signature });
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Başvuru kaydedilemedi. Lütfen tekrar deneyin." }, { status: 503 });
  }
}
