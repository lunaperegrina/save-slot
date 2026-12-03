import { and, asc, desc, eq, inArray, or, sql } from 'drizzle-orm'
import { copies, editionGames, editions, games } from './catalog.schema'
import {
  CatalogError, catalogLimit, catalogLimits, catalogText, validateFields, validateIdentifier,
  type AddToCollectionInput, type AddToCollectionResult, type CatalogEntry, type CollectionItem,
  type CreateCatalogEntryInput, type ListCollectionInput, type SearchCatalogInput,
} from './catalog'
import type { getDb } from './db.server'

type Database = ReturnType<typeof getDb>

const editionFields = {
  editionId: editions.id,
  title: editions.title,
  platform: editions.platform,
  format: editions.format,
  region: editions.region,
  games: sql<string>`json_group_array(
    json_object('gameId', ${games.id}, 'title', ${games.title}) order by ${games.titleKey}, ${games.id}
  )`.mapWith((json: string): CatalogEntry['games'] => JSON.parse(json)),
}

function catalogEntries(db: Database) {
  return db.select(editionFields).from(editions)
    .innerJoin(editionGames, eq(editionGames.editionId, editions.id))
    .innerJoin(games, eq(games.id, editionGames.gameId))
    .groupBy(editions.id)
}

function catalogKey(text: string): string {
  return text.toLocaleLowerCase('pt-BR').normalize('NFC')
}

export async function searchCatalog(db: Database, input: SearchCatalogInput): Promise<CatalogEntry[]> {
  validateFields(input, ['query', 'limit'])
  const query = catalogKey(catalogText(input.query, 'query', catalogLimits.query))
  const byGame = db.select({ editionId: editionGames.editionId }).from(editionGames)
    .innerJoin(games, eq(games.id, editionGames.gameId))
    .where(sql`instr(${games.titleKey}, ${query}) > 0`)

  return catalogEntries(db)
    .where(or(sql`instr(${editions.titleKey}, ${query}) > 0`, inArray(editions.id, byGame)))
    .orderBy(asc(editions.titleKey), asc(editions.id))
    .limit(catalogLimit(input.limit))
}

export async function createCatalogEntry(db: Database, input: CreateCatalogEntryInput): Promise<CatalogEntry> {
  validateFields(input, ['title', 'platform', 'format', 'region'])
  const title = catalogText(input.title, 'title', catalogLimits.title)
  const platform = catalogText(input.platform, 'platform', catalogLimits.platform)
  const format = catalogText(input.format, 'format', catalogLimits.format)
  const region = input.region == null ? null : catalogText(input.region, 'region', catalogLimits.region)
  const titleKey = catalogKey(title)
  const registrationKey = JSON.stringify([titleKey, catalogKey(platform), catalogKey(format), region && catalogKey(region)])
  const editionId = crypto.randomUUID()
  const newEdition = eq(editions.id, editionId)

  // Only a newly inserted edition can create a game or a link in this D1 batch.
  const [, , , entries] = await db.batch([
    db.insert(editions).values({ id: editionId, title, titleKey, platform, format, region, registrationKey })
      .onConflictDoNothing({ target: editions.registrationKey }),
    db.insert(games).select(db.select({
      id: sql<string>`${crypto.randomUUID()}`.as('id'), title: editions.title, titleKey: editions.titleKey,
    }).from(editions).where(newEdition)).onConflictDoNothing({ target: games.titleKey }),
    db.insert(editionGames).select(db.select({ editionId: editions.id, gameId: games.id })
      .from(editions).innerJoin(games, eq(games.titleKey, editions.titleKey)).where(newEdition)),
    catalogEntries(db).where(newEdition),
  ])

  if (!entries[0]) {
    throw new CatalogError('CATALOG_ENTRY_EXISTS', 'Já existe uma edição com esses dados. Busque e selecione a edição.')
  }
  return entries[0]
}

export async function addToCollection(
  db: Database, ownerId: string, input: AddToCollectionInput,
): Promise<AddToCollectionResult> {
  validateFields(input, ['editionId', 'idempotencyKey'])
  validateIdentifier(ownerId, 'ownerId')
  validateIdentifier(input.editionId, 'editionId', catalogLimits.editionId)
  validateIdentifier(input.idempotencyKey, 'idempotencyKey', catalogLimits.idempotencyKey)
  const { editionId, idempotencyKey } = input
  const copyId = crypto.randomUUID()

  // The copy is also the receipt. Read the winning row in the same batch as the insert.
  const [, [receipt]] = await db.batch([
    db.insert(copies).select(db.select({
      id: sql<string>`${copyId}`.as('id'),
      ownerId: sql<string>`${ownerId}`.as('owner_id'),
      editionId: editions.id,
      idempotencyKey: sql<string>`${idempotencyKey}`.as('idempotency_key'),
      addedAt: sql<number>`${Date.now()}`.as('added_at'),
    }).from(editions).where(eq(editions.id, editionId)))
      .onConflictDoNothing({ target: [copies.ownerId, copies.idempotencyKey] }),
    db.select({ copyId: copies.id, editionId: copies.editionId }).from(copies)
      .where(and(eq(copies.ownerId, ownerId), eq(copies.idempotencyKey, idempotencyKey))),
  ])

  if (!receipt) throw new CatalogError('EDITION_NOT_FOUND', 'Edição não encontrada.')
  if (receipt.editionId !== editionId) {
    throw new CatalogError('IDEMPOTENCY_CONFLICT', 'Esta chave já foi usada para outra edição.')
  }
  return { ...receipt, status: receipt.copyId === copyId ? 'added' : 'replayed' }
}

export async function listCollection(
  db: Database, ownerId: string, input: ListCollectionInput = {},
): Promise<CollectionItem[]> {
  validateFields(input, ['limit'])
  validateIdentifier(ownerId, 'ownerId')
  const items = await db.select({ ...editionFields, copyId: copies.id, addedAt: copies.addedAt })
    .from(copies)
    .innerJoin(editions, eq(editions.id, copies.editionId))
    .innerJoin(editionGames, eq(editionGames.editionId, editions.id))
    .innerJoin(games, eq(games.id, editionGames.gameId))
    .where(eq(copies.ownerId, ownerId))
    .groupBy(copies.id)
    .orderBy(desc(copies.addedAt), desc(copies.id))
    .limit(catalogLimit(input.limit))

  return items.map((item) => ({ ...item, addedAt: item.addedAt.toISOString() }))
}
