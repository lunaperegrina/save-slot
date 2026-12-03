# SaveSlot

SaveSlot is a collection for games and movies that you can eventually manage through conversation. The goal is to tell an assistant, “Add my physical Switch 2 edition of Hades II,” have it call a SaveSlot MCP tool, and see the result in the web collection. The assistant and web app will use the same database through a server API.

The data model distinguishes a **work** (a game or movie), a **commercial edition** (such as a cartridge, Blu-ray, or digital license), and a **copy** owned by a person. An edition can include multiple works, so a bundle remains one product and one copy. SaveSlot also models personal progress and ratings, a wishlist, marketplace listings, price observations, and alerts.

## Current status

This repository currently provides the **database foundation**, not a running web app or MCP server. It contains a Drizzle schema and two Cloudflare D1 compatible SQLite migrations. The previous prototype and plans are archived under [`docs/primeiro-prototipo/`](docs/primeiro-prototipo/). Authentication, HTTP/MCP operations, scheduled price checks, and marketplace integrations still need to be built. Do not use the SQL examples below as a substitute for server-side authorization.

## Clone and try the database locally

You need Git, Python 3, and the SQLite command-line tool. On Arch Linux, install any missing prerequisites with:

```sh
sudo pacman -S --needed git python sqlite
```

1. Clone the repository:

   ```sh
   git clone https://github.com/lunaperegrina/save-slot.git
   cd save-slot
   ```

   If the database branch has not been merged into `main` yet, run `git switch --track origin/feat/database-collection-wishlist-prices`.

2. Run the database contract tests:

   ```sh
   python3 -m unittest discover -s apps/api/test -v
   ```

3. Create a disposable local SQLite database and apply the migrations in order. Keep the following commands in the same shell so `$DB_FILE` remains available:

   ```sh
   DB_FILE="$(mktemp /tmp/saveslot-demo.XXXXXX.db)"
   sqlite3 "$DB_FILE" < apps/api/migrations/0001_collection.sql
   sqlite3 "$DB_FILE" < apps/api/migrations/0002_personal_and_offers.sql
   sqlite3 "$DB_FILE" '.tables'
   ```

4. Add a small sample collection. The owner ID is only a local test value; the future API will derive it from an authenticated session:

   ```sh
   sqlite3 "$DB_FILE" <<'SQL'
   PRAGMA foreign_keys = ON;
   INSERT INTO catalog_items (id, kind, title)
   VALUES ('hades-ii', 'game', 'Hades II');
   INSERT INTO editions (id, title, platform, format, medium)
   VALUES ('hades-switch-physical', 'Hades II', 'nintendo-switch-2', 'physical', 'cartridge');
   INSERT INTO edition_items (edition_id, item_id)
   VALUES ('hades-switch-physical', 'hades-ii');
   INSERT INTO copies (id, owner_id, edition_id, operation_key, request_hash)
   VALUES ('copy-1', 'demo-owner', 'hades-switch-physical', 'demo-add-1', 'demo-request-hash');
   INSERT INTO wishlist_items (id, owner_id, item_id, edition_id, target_amount_minor, currency)
   VALUES ('wish-1', 'demo-owner', 'hades-ii', 'hades-switch-physical', 25000, 'BRL');
   SQL
   ```

5. Query the collection and wishlist:

   ```sh
   sqlite3 -header -column "$DB_FILE" "SELECT c.id AS copy_id, i.title, e.platform, e.format FROM copies c JOIN editions e ON e.id = c.edition_id JOIN edition_items ei ON ei.edition_id = e.id JOIN catalog_items i ON i.id = ei.item_id WHERE c.owner_id = 'demo-owner';"
   sqlite3 -header -column "$DB_FILE" "SELECT i.title, w.target_amount_minor, w.currency FROM wishlist_items w JOIN catalog_items i ON i.id = w.item_id WHERE w.owner_id = 'demo-owner';"
   ```

   `25000 BRL` means BRL 250.00. The sample file is in `/tmp`; remove it when finished with `rm "$DB_FILE"`.

## Cloudflare D1 integration

The application is planned to run on Cloudflare Workers with D1 and Drizzle. When the API Worker exists, configure its `DB` binding and point `migrations_dir` to `apps/api/migrations` from the repository root, or `migrations` when running Wrangler from `apps/api`. Apply migrations with Wrangler to a **new local D1 database** and verify that running them a second time finds nothing pending. SQLite tests validate the schema but do not establish D1 runtime or concurrency behavior.

For table descriptions, idempotency rules, and the price-monitoring contract, see [`apps/api/README.md`](apps/api/README.md). The [product notes](docs/primeiro-prototipo/DOCS/PRODUCT.md) and [MVP plan](docs/primeiro-prototipo/DOCS/MVP.md) explain the intended end-to-end experience.
