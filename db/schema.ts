import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
export const applications = sqliteTable("basvurular", {
  id: text("basvuru_no").primaryKey(),
  signature: text("kayit_anahtari").notNull().unique(),
  firstName: text("ad").notNull(),
  lastName: text("soyad").notNull(),
  phone: text("iletisim_telefonu").notNull(),
  nationalId: text("tc_kimlik_no"),
  guardianPhone: text("veli_telefonu"),
  grade: text("sinif").notNull(),
  createdAt: text("basvuru_zamani_utc").default(sql`CURRENT_TIMESTAMP`).notNull()
});
