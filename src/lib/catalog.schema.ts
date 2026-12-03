import { sql } from 'drizzle-orm'
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { user } from './schema'

export const games = sqliteTable('games', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  titleKey: text('title_key').notNull().unique(),
}, (t) => [
  check('games_title_present', sql`length(trim(${t.title})) > 0 and length(trim(${t.titleKey})) > 0`),
])

export const editions = sqliteTable('editions', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  titleKey: text('title_key').notNull(),
  platform: text('platform').notNull(),
  format: text('format').notNull(),
  region: text('region'),
  registrationKey: text('registration_key').notNull().unique(),
}, (t) => [
  check('editions_title_present', sql`length(trim(${t.title})) > 0 and length(trim(${t.titleKey})) > 0`),
  check('editions_platform_present', sql`length(trim(${t.platform})) > 0`),
  check('editions_format_present', sql`length(trim(${t.format})) > 0`),
  check('editions_region_present_if_known', sql`${t.region} is null or length(trim(${t.region})) > 0`),
])

export const editionGames = sqliteTable('edition_games', {
  editionId: text('edition_id').notNull().references(() => editions.id, { onDelete: 'cascade' }),
  gameId: text('game_id').notNull().references(() => games.id, { onDelete: 'restrict' }),
}, (t) => [
  primaryKey({ columns: [t.editionId, t.gameId] }),
  index('edition_games_game_idx').on(t.gameId),
])

export const copies = sqliteTable('copies', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  editionId: text('edition_id').notNull().references(() => editions.id, { onDelete: 'restrict' }),
  idempotencyKey: text('idempotency_key').notNull(),
  addedAt: integer('added_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  uniqueIndex('copies_owner_key_unique').on(t.ownerId, t.idempotencyKey),
  index('copies_owner_added_at_idx').on(t.ownerId, t.addedAt, t.id),
  index('copies_edition_idx').on(t.editionId),
  check('copies_idempotency_key_present', sql`length(trim(${t.idempotencyKey})) > 0`),
])
