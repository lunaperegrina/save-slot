CREATE TABLE personal_states (
  owner_id TEXT NOT NULL,
  item_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE RESTRICT,
  progress_status TEXT NOT NULL DEFAULT 'not_started',
  progress_percent INTEGER NOT NULL DEFAULT 0,
  personal_rating INTEGER,
  notes TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (owner_id, item_id),
  CONSTRAINT personal_states_owner_nonempty CHECK (length(owner_id) > 0),
  CONSTRAINT personal_states_status_valid CHECK (progress_status IN ('not_started', 'in_progress', 'completed', 'paused', 'dropped')),
  CONSTRAINT personal_states_progress_range CHECK (progress_percent BETWEEN 0 AND 100),
  CONSTRAINT personal_states_rating_range CHECK (personal_rating IS NULL OR personal_rating BETWEEN 1 AND 10)
);
CREATE INDEX personal_states_item_id_idx ON personal_states (item_id);

CREATE TABLE wishlist_items (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL,
  item_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE RESTRICT,
  edition_id TEXT REFERENCES editions(id) ON DELETE RESTRICT,
  target_amount_minor INTEGER,
  currency TEXT NOT NULL DEFAULT 'BRL',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY (edition_id, item_id) REFERENCES edition_items(edition_id, item_id) ON DELETE RESTRICT,
  CONSTRAINT wishlist_owner_nonempty CHECK (length(owner_id) > 0),
  CONSTRAINT wishlist_target_positive CHECK (target_amount_minor IS NULL OR target_amount_minor > 0),
  CONSTRAINT wishlist_currency_code CHECK (length(currency) = 3)
);
CREATE UNIQUE INDEX wishlist_item_only_unique ON wishlist_items (owner_id, item_id) WHERE edition_id IS NULL;
CREATE UNIQUE INDEX wishlist_edition_unique ON wishlist_items (owner_id, edition_id) WHERE edition_id IS NOT NULL;
CREATE UNIQUE INDEX wishlist_id_edition_unique ON wishlist_items (id, edition_id);
CREATE INDEX wishlist_owner_created_idx ON wishlist_items (owner_id, created_at, id);
CREATE INDEX wishlist_item_id_idx ON wishlist_items (item_id);
CREATE INDEX wishlist_edition_item_idx ON wishlist_items (edition_id, item_id);

CREATE TABLE marketplace_listings (
  id TEXT PRIMARY KEY NOT NULL,
  provider TEXT NOT NULL,
  market TEXT NOT NULL,
  external_id TEXT NOT NULL,
  edition_id TEXT REFERENCES editions(id) ON DELETE RESTRICT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CONSTRAINT marketplace_listing_provider_valid CHECK (provider IN ('fixture', 'mercado_livre', 'amazon')),
  CONSTRAINT marketplace_listing_market_nonempty CHECK (length(market) > 0),
  CONSTRAINT marketplace_listing_external_nonempty CHECK (length(external_id) > 0)
);
CREATE UNIQUE INDEX marketplace_listing_external_unique ON marketplace_listings (provider, market, external_id);
CREATE UNIQUE INDEX marketplace_listing_id_edition_unique ON marketplace_listings (id, edition_id);
CREATE INDEX marketplace_listing_edition_idx ON marketplace_listings (edition_id);

CREATE TABLE wishlist_listings (
  wishlist_item_id TEXT NOT NULL REFERENCES wishlist_items(id) ON DELETE CASCADE,
  listing_id TEXT NOT NULL REFERENCES marketplace_listings(id) ON DELETE RESTRICT,
  edition_id TEXT REFERENCES editions(id) ON DELETE RESTRICT,
  match_status TEXT NOT NULL DEFAULT 'candidate',
  PRIMARY KEY (wishlist_item_id, listing_id),
  FOREIGN KEY (wishlist_item_id, edition_id) REFERENCES wishlist_items(id, edition_id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id, edition_id) REFERENCES marketplace_listings(id, edition_id) ON DELETE RESTRICT,
  CONSTRAINT wishlist_listings_status_valid CHECK (match_status IN ('candidate', 'verified', 'rejected')),
  CONSTRAINT wishlist_listings_verified_edition CHECK (match_status <> 'verified' OR edition_id IS NOT NULL)
);
CREATE INDEX wishlist_listings_listing_id_idx ON wishlist_listings (listing_id);

CREATE TABLE offer_snapshots (
  id TEXT PRIMARY KEY NOT NULL,
  listing_id TEXT NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  event_key TEXT NOT NULL,
  source_url TEXT NOT NULL,
  amount_minor INTEGER,
  shipping_minor INTEGER,
  currency TEXT,
  availability TEXT NOT NULL,
  observed_at INTEGER NOT NULL,
  received_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER,
  CONSTRAINT offer_snapshots_event_nonempty CHECK (length(event_key) > 0),
  CONSTRAINT offer_snapshots_url_nonempty CHECK (length(source_url) > 0),
  CONSTRAINT offer_snapshots_amount_nonnegative CHECK (amount_minor IS NULL OR amount_minor >= 0),
  CONSTRAINT offer_snapshots_shipping_nonnegative CHECK (shipping_minor IS NULL OR shipping_minor >= 0),
  CONSTRAINT offer_snapshots_currency_code CHECK (currency IS NULL OR length(currency) = 3),
  CONSTRAINT offer_snapshots_availability_valid CHECK (availability IN ('available', 'unavailable', 'unknown')),
  CONSTRAINT offer_snapshots_available_price CHECK (availability <> 'available' OR (amount_minor IS NOT NULL AND currency IS NOT NULL)),
  CONSTRAINT offer_snapshots_expiry_valid CHECK (expires_at IS NULL OR expires_at > observed_at)
);
CREATE UNIQUE INDEX offer_snapshots_event_unique ON offer_snapshots (listing_id, event_key);
CREATE UNIQUE INDEX offer_snapshots_listing_id_unique ON offer_snapshots (listing_id, id);
CREATE INDEX offer_snapshots_listing_observed_idx ON offer_snapshots (listing_id, observed_at, id);
CREATE INDEX offer_snapshots_expires_idx ON offer_snapshots (expires_at);

CREATE TABLE offer_monitor_states (
  wishlist_item_id TEXT NOT NULL,
  listing_id TEXT NOT NULL,
  last_observation_id TEXT REFERENCES offer_snapshots(id) ON DELETE RESTRICT,
  last_observed_at INTEGER,
  was_above_target INTEGER,
  target_amount_minor INTEGER NOT NULL,
  currency TEXT NOT NULL,
  PRIMARY KEY (wishlist_item_id, listing_id),
  FOREIGN KEY (wishlist_item_id, listing_id) REFERENCES wishlist_listings(wishlist_item_id, listing_id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id, last_observation_id) REFERENCES offer_snapshots(listing_id, id) ON DELETE RESTRICT,
  CONSTRAINT monitor_target_positive CHECK (target_amount_minor > 0),
  CONSTRAINT monitor_currency_code CHECK (length(currency) = 3),
  CONSTRAINT monitor_above_boolean CHECK (was_above_target IS NULL OR was_above_target IN (0, 1))
);

CREATE TABLE price_alerts (
  id TEXT PRIMARY KEY NOT NULL,
  wishlist_item_id TEXT NOT NULL,
  listing_id TEXT NOT NULL,
  observation_id TEXT NOT NULL REFERENCES offer_snapshots(id) ON DELETE RESTRICT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY (wishlist_item_id, listing_id) REFERENCES wishlist_listings(wishlist_item_id, listing_id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id, observation_id) REFERENCES offer_snapshots(listing_id, id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX price_alerts_wish_observation_unique ON price_alerts (wishlist_item_id, observation_id);
CREATE INDEX price_alerts_wishlist_created_idx ON price_alerts (wishlist_item_id, created_at, id);
CREATE INDEX price_alerts_listing_id_idx ON price_alerts (listing_id);
