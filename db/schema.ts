import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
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

export const adminSessions = sqliteTable("yonetim_oturumlari", {
  tokenHash: text("token_ozeti").primaryKey(),
  expiresAt: integer("bitis").notNull()
});
export const loginAttempts = sqliteTable("yonetim_giris_denemeleri", {
  bucket: text("grup").primaryKey(),
  attempts: integer("deneme").notNull(),
  expiresAt: integer("bitis").notNull()
});
