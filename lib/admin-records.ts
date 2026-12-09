import { desc, count } from "drizzle-orm";
import { getDb } from "../db";
import { applications as a } from "../db/schema";

export const pageSize = 50;
export async function registrationCount() {
  const [row] = await getDb().select({ total: count() }).from(a);
  return row.total;
}
export function registrationBatch(limit: number, offset: number) {
  return getDb().select({
    firstName: a.firstName, lastName: a.lastName, nationalId: a.nationalId,
    grade: a.grade, contactPhone: a.phone, guardianPhone: a.guardianPhone, createdAt: a.createdAt
  }).from(a).orderBy(desc(a.createdAt), desc(a.id)).limit(limit).offset(offset);
}
export const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", hour12: false
});
export function localDate(value: string) {
  return dateFormat.format(new Date(value.replace(" ", "T") + "Z"));
}
