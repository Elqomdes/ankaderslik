CREATE TABLE `basvurular` (
	`basvuru_no` text PRIMARY KEY NOT NULL,
	`kayit_anahtari` text NOT NULL,
	`ad` text NOT NULL,
	`soyad` text NOT NULL,
	`iletisim_telefonu` text NOT NULL,
	`sinif` text NOT NULL,
	`basvuru_zamani_utc` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `basvurular_kayit_anahtari_unique` ON `basvurular` (`kayit_anahtari`);