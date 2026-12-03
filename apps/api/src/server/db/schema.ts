import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

// IDs are assigned by the application. The SQL migrations in
// apps/api/migrations are the source of truth for D1; keep these in sync.
export const catalogItems = sqliteTable(
  "catalog_items",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    kind: text("kind", { enum: ["game", "movie"] }).notNull(),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    check("catalog_items_title_nonempty", sql`length(trim(${table.title})) > 0`),
    check("catalog_items_kind_valid", sql`${table.kind} in ('game', 'movie')`),
  ],
);

export const editions = sqliteTable(
  "editions",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    platform: text("platform"),
    format: text("format", { enum: ["physical", "digital"] }).notNull(),
    medium: text("medium").notNull(),
    region: text("region"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    check("editions_title_nonempty", sql`length(trim(${table.title})) > 0`),
    check("editions_platform_nonempty", sql`${table.platform} is null or length(trim(${table.platform})) > 0`),
    check("editions_format_valid", sql`${table.format} in ('physical', 'digital')`),
    check("editions_medium_nonempty", sql`length(trim(${table.medium})) > 0`),
    check("editions_region_nonempty", sql`${table.region} is null or length(trim(${table.region})) > 0`),
  ],
);

export const editionItems = sqliteTable(
  "edition_items",
  {
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id, { onDelete: "restrict" }),
    itemId: text("item_id")
      .notNull()
      .references(() => catalogItems.id, { onDelete: "restrict" }),
  },
  (table) => [
    primaryKey({ columns: [table.editionId, table.itemId] }),
    index("edition_items_item_id_idx").on(table.itemId),
  ],
);

export const copies = sqliteTable(
  "copies",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id, { onDelete: "restrict" }),
    operationKey: text("operation_key").notNull(),
    requestHash: text("request_hash").notNull(),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("copies_owner_operation_unique").on(table.ownerId, table.operationKey),
    index("copies_owner_created_idx").on(table.ownerId, table.createdAt, table.id),
    index("copies_edition_id_idx").on(table.editionId),
    check("copies_owner_nonempty", sql`length(${table.ownerId}) > 0`),
    check("copies_operation_nonempty", sql`length(${table.operationKey}) > 0`),
    check("copies_request_hash_nonempty", sql`length(${table.requestHash}) > 0`),
  ],
);

// Progress and rating belong to the work, regardless of owned copies.
export const personalStates = sqliteTable(
  "personal_states",
  {
    ownerId: text("owner_id").notNull(),
    itemId: text("item_id").notNull().references(() => catalogItems.id, { onDelete: "restrict" }),
    progressStatus: text("progress_status", {
      enum: ["not_started", "in_progress", "completed", "paused", "dropped"],
    }).notNull().default("not_started"),
    progressPercent: integer("progress_percent").notNull().default(0),
    personalRating: integer("personal_rating"),
    notes: text("notes"),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    primaryKey({ columns: [table.ownerId, table.itemId] }),
    index("personal_states_item_id_idx").on(table.itemId),
    check("personal_states_owner_nonempty", sql`length(${table.ownerId}) > 0`),
    check("personal_states_status_valid", sql`${table.progressStatus} in ('not_started', 'in_progress', 'completed', 'paused', 'dropped')`),
    check("personal_states_progress_range", sql`${table.progressPercent} between 0 and 100`),
    check("personal_states_rating_range", sql`${table.personalRating} is null or ${table.personalRating} between 1 and 10`),
  ],
);

export const wishlistItems = sqliteTable(
  "wishlist_items",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    itemId: text("item_id").notNull().references(() => catalogItems.id, { onDelete: "restrict" }),
    editionId: text("edition_id").references(() => editions.id, { onDelete: "restrict" }),
    targetAmountMinor: integer("target_amount_minor"),
    currency: text("currency").notNull().default("BRL"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    foreignKey({ columns: [table.editionId, table.itemId], foreignColumns: [editionItems.editionId, editionItems.itemId] }).onDelete("restrict"),
    uniqueIndex("wishlist_item_only_unique").on(table.ownerId, table.itemId).where(sql`${table.editionId} is null`),
    uniqueIndex("wishlist_edition_unique").on(table.ownerId, table.editionId).where(sql`${table.editionId} is not null`),
    uniqueIndex("wishlist_id_edition_unique").on(table.id, table.editionId),
    index("wishlist_owner_created_idx").on(table.ownerId, table.createdAt, table.id),
    index("wishlist_item_id_idx").on(table.itemId),
    index("wishlist_edition_item_idx").on(table.editionId, table.itemId),
    check("wishlist_owner_nonempty", sql`length(${table.ownerId}) > 0`),
    check("wishlist_target_positive", sql`${table.targetAmountMinor} is null or ${table.targetAmountMinor} > 0`),
    check("wishlist_currency_code", sql`length(${table.currency}) = 3`),
  ],
);

// Synthetic sources support the repeatable demo. Marketplace content is
// short-lived; these rows retain stable identifiers rather than product text.
export const marketplaceListings = sqliteTable(
  "marketplace_listings",
  {
    id: text("id").primaryKey(),
    provider: text("provider", { enum: ["fixture", "mercado_livre", "amazon"] }).notNull(),
    market: text("market").notNull(),
    externalId: text("external_id").notNull(),
    editionId: text("edition_id").references(() => editions.id, { onDelete: "restrict" }),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("marketplace_listing_external_unique").on(table.provider, table.market, table.externalId),
    uniqueIndex("marketplace_listing_id_edition_unique").on(table.id, table.editionId),
    index("marketplace_listing_edition_idx").on(table.editionId),
    check("marketplace_listing_provider_valid", sql`${table.provider} in ('fixture', 'mercado_livre', 'amazon')`),
    check("marketplace_listing_market_nonempty", sql`length(${table.market}) > 0`),
    check("marketplace_listing_external_nonempty", sql`length(${table.externalId}) > 0`),
  ],
);

export const wishlistListings = sqliteTable(
  "wishlist_listings",
  {
    wishlistItemId: text("wishlist_item_id").notNull().references(() => wishlistItems.id, { onDelete: "cascade" }),
    listingId: text("listing_id").notNull().references(() => marketplaceListings.id, { onDelete: "restrict" }),
    editionId: text("edition_id").references(() => editions.id, { onDelete: "restrict" }),
    matchStatus: text("match_status", { enum: ["candidate", "verified", "rejected"] }).notNull().default("candidate"),
  },
  (table) => [
    primaryKey({ columns: [table.wishlistItemId, table.listingId] }),
    foreignKey({ columns: [table.wishlistItemId, table.editionId], foreignColumns: [wishlistItems.id, wishlistItems.editionId] }).onDelete("cascade"),
    foreignKey({ columns: [table.listingId, table.editionId], foreignColumns: [marketplaceListings.id, marketplaceListings.editionId] }).onDelete("restrict"),
    index("wishlist_listings_listing_id_idx").on(table.listingId),
    check("wishlist_listings_status_valid", sql`${table.matchStatus} in ('candidate', 'verified', 'rejected')`),
    check("wishlist_listings_verified_edition", sql`${table.matchStatus} <> 'verified' or ${table.editionId} is not null`),
  ],
);

export const offerSnapshots = sqliteTable(
  "offer_snapshots",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id").notNull().references(() => marketplaceListings.id, { onDelete: "cascade" }),
    eventKey: text("event_key").notNull(),
    sourceUrl: text("source_url").notNull(),
    amountMinor: integer("amount_minor"),
    shippingMinor: integer("shipping_minor"),
    currency: text("currency"),
    availability: text("availability", { enum: ["available", "unavailable", "unknown"] }).notNull(),
    observedAt: integer("observed_at").notNull(),
    receivedAt: integer("received_at").notNull().default(sql`(unixepoch())`),
    expiresAt: integer("expires_at"),
  },
  (table) => [
    uniqueIndex("offer_snapshots_event_unique").on(table.listingId, table.eventKey),
    uniqueIndex("offer_snapshots_listing_id_unique").on(table.listingId, table.id),
    index("offer_snapshots_listing_observed_idx").on(table.listingId, table.observedAt, table.id),
    index("offer_snapshots_expires_idx").on(table.expiresAt),
    check("offer_snapshots_event_nonempty", sql`length(${table.eventKey}) > 0`),
    check("offer_snapshots_url_nonempty", sql`length(${table.sourceUrl}) > 0`),
    check("offer_snapshots_amount_nonnegative", sql`${table.amountMinor} is null or ${table.amountMinor} >= 0`),
    check("offer_snapshots_shipping_nonnegative", sql`${table.shippingMinor} is null or ${table.shippingMinor} >= 0`),
    check("offer_snapshots_currency_code", sql`${table.currency} is null or length(${table.currency}) = 3`),
    check("offer_snapshots_availability_valid", sql`${table.availability} in ('available', 'unavailable', 'unknown')`),
    check("offer_snapshots_available_price", sql`${table.availability} <> 'available' or (${table.amountMinor} is not null and ${table.currency} is not null)`),
    check("offer_snapshots_expiry_valid", sql`${table.expiresAt} is null or ${table.expiresAt} > ${table.observedAt}`),
  ],
);

// The monitor compares only observations after the last processed event. It
// must update this row and insert an alert atomically when crossing the target.
export const offerMonitorStates = sqliteTable(
  "offer_monitor_states",
  {
    wishlistItemId: text("wishlist_item_id").notNull(),
    listingId: text("listing_id").notNull(),
    lastObservationId: text("last_observation_id").references(() => offerSnapshots.id, { onDelete: "restrict" }),
    lastObservedAt: integer("last_observed_at"),
    wasAboveTarget: integer("was_above_target", { mode: "boolean" }),
    targetAmountMinor: integer("target_amount_minor").notNull(),
    currency: text("currency").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.wishlistItemId, table.listingId] }),
    foreignKey({ columns: [table.wishlistItemId, table.listingId], foreignColumns: [wishlistListings.wishlistItemId, wishlistListings.listingId] }).onDelete("cascade"),
    foreignKey({ columns: [table.listingId, table.lastObservationId], foreignColumns: [offerSnapshots.listingId, offerSnapshots.id] }).onDelete("restrict"),
    check("monitor_target_positive", sql`${table.targetAmountMinor} > 0`),
    check("monitor_currency_code", sql`length(${table.currency}) = 3`),
    check("monitor_above_boolean", sql`${table.wasAboveTarget} is null or ${table.wasAboveTarget} in (0, 1)`),
  ],
);

export const priceAlerts = sqliteTable(
  "price_alerts",
  {
    id: text("id").primaryKey(),
    wishlistItemId: text("wishlist_item_id").notNull(),
    listingId: text("listing_id").notNull(),
    observationId: text("observation_id").notNull().references(() => offerSnapshots.id, { onDelete: "restrict" }),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    foreignKey({ columns: [table.wishlistItemId, table.listingId], foreignColumns: [wishlistListings.wishlistItemId, wishlistListings.listingId] }).onDelete("cascade"),
    foreignKey({ columns: [table.listingId, table.observationId], foreignColumns: [offerSnapshots.listingId, offerSnapshots.id] }).onDelete("restrict"),
    uniqueIndex("price_alerts_wish_observation_unique").on(table.wishlistItemId, table.observationId),
    index("price_alerts_wishlist_created_idx").on(table.wishlistItemId, table.createdAt, table.id),
    index("price_alerts_listing_id_idx").on(table.listingId),
  ],
);
