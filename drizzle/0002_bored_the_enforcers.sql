CREATE TABLE `yonetim_oturumlari` (
	`token_ozeti` text PRIMARY KEY NOT NULL,
	`bitis` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `yonetim_giris_denemeleri` (
	`grup` text PRIMARY KEY NOT NULL,
	`deneme` integer NOT NULL,
	`bitis` integer NOT NULL
);
