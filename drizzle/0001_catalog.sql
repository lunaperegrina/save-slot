CREATE TABLE `copies` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`edition_id` text NOT NULL,
	`idempotency_key` text NOT NULL,
	`added_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`edition_id`) REFERENCES `editions`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "copies_idempotency_key_present" CHECK(length(trim("copies"."idempotency_key")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `copies_owner_key_unique` ON `copies` (`owner_id`,`idempotency_key`);--> statement-breakpoint
CREATE INDEX `copies_owner_added_at_idx` ON `copies` (`owner_id`,`added_at`,`id`);--> statement-breakpoint
CREATE INDEX `copies_edition_idx` ON `copies` (`edition_id`);--> statement-breakpoint
CREATE TABLE `edition_games` (
	`edition_id` text NOT NULL,
	`game_id` text NOT NULL,
	PRIMARY KEY(`edition_id`, `game_id`),
	FOREIGN KEY (`edition_id`) REFERENCES `editions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `edition_games_game_idx` ON `edition_games` (`game_id`);--> statement-breakpoint
CREATE TABLE `editions` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`title_key` text NOT NULL,
	`platform` text NOT NULL,
	`format` text NOT NULL,
	`region` text,
	`registration_key` text NOT NULL,
	CONSTRAINT "editions_title_present" CHECK(length(trim("editions"."title")) > 0 and length(trim("editions"."title_key")) > 0),
	CONSTRAINT "editions_platform_present" CHECK(length(trim("editions"."platform")) > 0),
	CONSTRAINT "editions_format_present" CHECK(length(trim("editions"."format")) > 0),
	CONSTRAINT "editions_region_present_if_known" CHECK("editions"."region" is null or length(trim("editions"."region")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `editions_registration_key_unique` ON `editions` (`registration_key`);--> statement-breakpoint
CREATE TABLE `games` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`title_key` text NOT NULL,
	CONSTRAINT "games_title_present" CHECK(length(trim("games"."title")) > 0 and length(trim("games"."title_key")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `games_title_key_unique` ON `games` (`title_key`);
--> statement-breakpoint
-- Catálogo fictício da demonstração. As coleções pessoais começam vazias.
INSERT INTO games (id, title, title_key) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Farol de Vidro Lunar', 'farol de vidro lunar'),
  ('10000000-0000-4000-8000-000000000002', 'Oficina das Nuvens de Papel', 'oficina das nuvens de papel');
--> statement-breakpoint
INSERT INTO editions (id, title, title_key, platform, format, region, registration_key) VALUES
  ('20000000-0000-4000-8000-000000000001', 'Farol de Vidro Lunar', 'farol de vidro lunar', 'Orbe', 'Cartucho', 'BR',
   '["farol de vidro lunar","orbe","cartucho","br"]'),
  ('20000000-0000-4000-8000-000000000002', 'Farol de Vidro Lunar', 'farol de vidro lunar', 'Orbe', 'Licença digital', NULL,
   '["farol de vidro lunar","orbe","licença digital",null]'),
  ('20000000-0000-4000-8000-000000000003', 'Arquivo de Neblina', 'arquivo de neblina', 'Orbe', 'Disco', 'BR',
   '["arquivo de neblina","orbe","disco","br"]');
--> statement-breakpoint
INSERT INTO edition_games (edition_id, game_id) VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002');
