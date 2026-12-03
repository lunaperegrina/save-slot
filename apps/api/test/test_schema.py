"""SQLite contract tests for the D1 schema (Python standard library)."""

import sqlite3
import unittest
from pathlib import Path


MIGRATIONS = Path(__file__).parents[1] / "migrations"
MIGRATION = MIGRATIONS / "0001_collection.sql"
EXTENSION = MIGRATIONS / "0002_personal_and_offers.sql"


class CollectionSchemaTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript(MIGRATION.read_text())
        self.db.executescript(EXTENSION.read_text())
        self.db.execute(
            "INSERT INTO catalog_items (id, title, kind) VALUES (?, ?, ?)",
            ("item-1", "Hades II", "game"),
        )
        self.db.execute(
            "INSERT INTO editions (id, title, platform, format, medium, region) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (
                "edition-1", "Hades II", "nintendo-switch-2", "physical", "cartridge", None,
            ),
        )
        self.db.execute(
            "INSERT INTO edition_items (edition_id, item_id) VALUES (?, ?)",
            ("edition-1", "item-1"),
        )

    def tearDown(self):
        self.db.close()

    def add_copy(self, copy_id, owner, operation, request_hash="hash-1"):
        self.db.execute(
            "INSERT INTO copies (id, owner_id, edition_id, operation_key, request_hash) "
            "VALUES (?, ?, 'edition-1', ?, ?)",
            (copy_id, owner, operation, request_hash),
        )

    def test_same_operation_cannot_add_a_second_copy(self):
        self.add_copy("copy-1", "demo", "request-1")
        self.db.execute(
            "INSERT INTO copies (id, owner_id, edition_id, operation_key, request_hash) "
            "VALUES ('copy-2', 'demo', 'edition-1', 'request-1', 'hash-2') "
            "ON CONFLICT(owner_id, operation_key) DO NOTHING"
        )
        self.assertEqual(self.db.execute("SELECT count(*) FROM copies").fetchone()[0], 1)
        self.assertEqual(
            self.db.execute(
                "SELECT id, request_hash FROM copies WHERE owner_id = ? AND operation_key = ?",
                ("demo", "request-1"),
            ).fetchone(),
            ("copy-1", "hash-1"),
        )

    def test_distinct_operations_and_owners_can_hold_same_edition(self):
        self.add_copy("copy-1", "demo", "request-1")
        self.add_copy("copy-2", "demo", "request-2")
        self.add_copy("copy-3", "someone-else", "request-1")
        self.assertEqual(self.db.execute("SELECT count(*) FROM copies").fetchone()[0], 3)

    def test_catalog_and_relationship_constraints(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO catalog_items (id, title, kind) VALUES ('i2', 'Another title', 'book')")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO edition_items VALUES ('edition-1', 'item-1')")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO edition_items VALUES ('missing', 'item-1')")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO editions (id, title, platform, format, medium) "
                "VALUES ('bad', 'Hades II', 'pc', 'cartridge', 'disc')"
            )
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_collection_join(self):
        self.add_copy("copy-1", "demo", "request-1")
        row = self.db.execute(
            "SELECT c.id, e.platform, e.format, e.region, g.title "
            "FROM copies c JOIN editions e ON c.edition_id = e.id "
            "JOIN edition_items eg ON eg.edition_id = e.id "
            "JOIN catalog_items g ON g.id = eg.item_id WHERE c.owner_id = ?",
            ("demo",),
        ).fetchone()
        self.assertEqual(row, ("copy-1", "nintendo-switch-2", "physical", None, "Hades II"))

    def test_progress_and_rating_are_per_person_and_item(self):
        self.db.execute(
            "INSERT INTO personal_states (owner_id, item_id, progress_status, progress_percent, personal_rating) "
            "VALUES ('demo', 'item-1', 'in_progress', 60, 9)"
        )
        self.db.execute(
            "INSERT INTO personal_states (owner_id, item_id) VALUES ('someone-else', 'item-1')"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO personal_states (owner_id, item_id, personal_rating) "
                "VALUES ('invalid', 'item-1', 11)"
            )
        self.assertEqual(self.db.execute("SELECT count(*) FROM personal_states").fetchone()[0], 2)

    def test_wishlist_dedup_and_edition_membership(self):
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, target_amount_minor) "
            "VALUES ('wish-1', 'demo', 'item-1', 18000)"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO wishlist_items (id, owner_id, item_id) VALUES ('wish-duplicate', 'demo', 'item-1')"
            )
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id) "
            "VALUES ('wish-2', 'demo', 'item-1', 'edition-1')"
        )
        self.db.execute("INSERT INTO catalog_items (id, title, kind) VALUES ('item-2', 'Other', 'movie')")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id) "
                "VALUES ('wish-invalid', 'demo', 'item-2', 'edition-1')"
            )
        self.assertEqual(self.db.execute("SELECT count(*) FROM wishlist_items").fetchone()[0], 2)

    def test_offer_matching_and_expiring_snapshot(self):
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id, target_amount_minor) "
            "VALUES ('wish-1', 'demo', 'item-1', 'edition-1', 18000)"
        )
        self.db.execute(
            "INSERT INTO marketplace_listings (id, provider, market, external_id, edition_id) "
            "VALUES ('listing-1', 'fixture', 'demo', 'store-a', 'edition-1')"
        )
        self.db.execute(
            "INSERT INTO wishlist_listings (wishlist_item_id, listing_id, edition_id, match_status) "
            "VALUES ('wish-1', 'listing-1', 'edition-1', 'verified')"
        )
        self.db.execute(
            "INSERT INTO offer_snapshots (id, listing_id, event_key, source_url, amount_minor, shipping_minor, currency, availability, observed_at) "
            "VALUES ('snapshot-1', 'listing-1', 'read-1', 'https://example.test/store-a', 15990, 1000, 'BRL', 'available', 100)"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO offer_snapshots (id, listing_id, event_key, source_url, amount_minor, currency, availability, observed_at) "
                "VALUES ('replay', 'listing-1', 'read-1', 'https://example.test/store-a', 15990, 'BRL', 'available', 100)"
            )
        self.assertEqual(
            self.db.execute(
                "SELECT s.amount_minor + s.shipping_minor FROM offer_snapshots s "
                "JOIN wishlist_listings wl ON wl.listing_id = s.listing_id "
                "JOIN wishlist_items w ON w.id = wl.wishlist_item_id "
                "JOIN marketplace_listings l ON l.id = s.listing_id "
                "WHERE wl.match_status = 'verified' AND w.edition_id = l.edition_id "
                "AND (s.expires_at IS NULL OR s.expires_at > 150) AND s.availability = 'available' "
                "AND s.currency = w.currency AND s.amount_minor + s.shipping_minor <= w.target_amount_minor"
            ).fetchone(),
            (16990,),
        )

    def test_movie_catalog_and_wishlist_use_the_same_model(self):
        self.db.execute(
            "INSERT INTO catalog_items (id, title, kind) "
            "VALUES ('film-1', 'Dune', 'movie')"
        )
        self.db.execute(
            "INSERT INTO catalog_items (id, title, kind) "
            "VALUES ('game-dune', 'Dune', 'game')"
        )
        self.db.execute(
            "INSERT INTO editions (id, title, platform, format, medium) "
            "VALUES ('film-edition', 'Dune 4K', NULL, 'physical', '4k-blu-ray')"
        )
        self.db.execute("INSERT INTO edition_items VALUES ('film-edition', 'film-1')")
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id, target_amount_minor) "
            "VALUES ('film-wish', 'demo', 'film-1', 'film-edition', 9000)"
        )
        self.db.execute(
            "INSERT INTO personal_states (owner_id, item_id, progress_status, personal_rating) "
            "VALUES ('demo', 'film-1', 'completed', 8)"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id) "
                "VALUES ('wrong-kind', 'other', 'game-dune', 'film-edition')"
            )
        self.assertEqual(self.db.execute("SELECT count(*) FROM wishlist_items WHERE id = 'film-wish'").fetchone()[0], 1)

    def test_alert_identity_is_unique_per_wish_and_observation(self):
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id, target_amount_minor) "
            "VALUES ('wish-1', 'demo', 'item-1', 'edition-1', 25000)"
        )
        self.db.execute(
            "INSERT INTO marketplace_listings (id, provider, market, external_id, edition_id) "
            "VALUES ('listing-1', 'fixture', 'demo', 'store-a', 'edition-1')"
        )
        self.db.execute("INSERT INTO wishlist_listings VALUES ('wish-1', 'listing-1', 'edition-1', 'verified')")
        for n, amount in ((1, 27900), (2, 24990)):
            self.db.execute(
                "INSERT INTO offer_snapshots "
                "(id, listing_id, event_key, source_url, amount_minor, currency, availability, observed_at) "
                "VALUES (?, 'listing-1', ?, 'https://example.test/store-a', ?, 'BRL', 'available', ?)",
                (f"read-{n}", f"event-{n}", amount, n),
            )
        self.db.execute(
            "INSERT INTO offer_monitor_states "
            "(wishlist_item_id, listing_id, last_observation_id, last_observed_at, was_above_target, target_amount_minor, currency) "
            "VALUES ('wish-1', 'listing-1', 'read-2', 2, 0, 25000, 'BRL')"
        )
        self.db.execute(
            "INSERT INTO price_alerts (id, wishlist_item_id, listing_id, observation_id) "
            "VALUES ('alert-1', 'wish-1', 'listing-1', 'read-2')"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO price_alerts (id, wishlist_item_id, listing_id, observation_id) "
                "VALUES ('alert-2', 'wish-1', 'listing-1', 'read-2')"
            )
        self.assertEqual(self.db.execute("SELECT count(*) FROM price_alerts").fetchone()[0], 1)

    def test_verified_match_rejects_wrong_edition(self):
        self.db.execute(
            "INSERT INTO editions (id, title, format, medium) "
            "VALUES ('edition-2', 'Hades II digital', 'digital', 'license')"
        )
        self.db.execute("INSERT INTO edition_items VALUES ('edition-2', 'item-1')")
        self.db.execute(
            "INSERT INTO wishlist_items (id, owner_id, item_id, edition_id) "
            "VALUES ('wish-1', 'demo', 'item-1', 'edition-1')"
        )
        self.db.execute(
            "INSERT INTO marketplace_listings (id, provider, market, external_id, edition_id) "
            "VALUES ('digital', 'fixture', 'demo', 'digital-offer', 'edition-2')"
        )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO wishlist_listings VALUES ('wish-1', 'digital', 'edition-1', 'verified')"
            )
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute(
                "INSERT INTO wishlist_listings VALUES ('wish-1', 'digital', NULL, 'verified')"
            )
        self.assertEqual(self.db.execute("SELECT count(*) FROM wishlist_listings").fetchone()[0], 0)


if __name__ == "__main__":
    unittest.main()
