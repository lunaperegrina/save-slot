CREATE TABLE catalog_items (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CONSTRAINT catalog_items_title_nonempty CHECK (length(trim(title)) > 0),
  CONSTRAINT catalog_items_kind_valid CHECK (kind IN ('game', 'movie'))
);

CREATE TABLE editions (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  platform TEXT,
  format TEXT NOT NULL,
  medium TEXT NOT NULL,
  region TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CONSTRAINT editions_title_nonempty CHECK (length(trim(title)) > 0),
  CONSTRAINT editions_platform_nonempty CHECK (platform IS NULL OR length(trim(platform)) > 0),
  CONSTRAINT editions_format_valid CHECK (format IN ('physical', 'digital')),
  CONSTRAINT editions_medium_nonempty CHECK (length(trim(medium)) > 0),
  CONSTRAINT editions_region_nonempty CHECK (region IS NULL OR length(trim(region)) > 0)
);

CREATE TABLE edition_items (
  edition_id TEXT NOT NULL REFERENCES editions(id) ON DELETE RESTRICT,
  item_id TEXT NOT NULL REFERENCES catalog_items(id) ON DELETE RESTRICT,
  PRIMARY KEY (edition_id, item_id)
);
CREATE INDEX edition_items_item_id_idx ON edition_items (item_id);

CREATE TABLE copies (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL,
  edition_id TEXT NOT NULL REFERENCES editions(id) ON DELETE RESTRICT,
  operation_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CONSTRAINT copies_owner_nonempty CHECK (length(owner_id) > 0),
  CONSTRAINT copies_operation_nonempty CHECK (length(operation_key) > 0),
  CONSTRAINT copies_request_hash_nonempty CHECK (length(request_hash) > 0)
);
CREATE UNIQUE INDEX copies_owner_operation_unique ON copies (owner_id, operation_key);
CREATE INDEX copies_owner_created_idx ON copies (owner_id, created_at, id);
CREATE INDEX copies_edition_id_idx ON copies (edition_id);
