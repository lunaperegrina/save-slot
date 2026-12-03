export interface SearchCatalogInput {
  query: string
  limit?: number
}

export interface CreateCatalogEntryInput {
  title: string
  platform: string
  format: string
  region?: string | null
}

export interface AddToCollectionInput {
  editionId: string
  idempotencyKey: string
}

export interface ListCollectionInput {
  limit?: number
}

export interface CatalogEntry {
  editionId: string
  title: string
  platform: string
  format: string
  region: string | null
  games: { gameId: string; title: string }[]
}

export interface CollectionItem extends CatalogEntry {
  copyId: string
  addedAt: string
}

export interface AddToCollectionResult {
  status: 'added' | 'replayed'
  copyId: string
  editionId: string
}

export type CatalogErrorCode =
  | 'INVALID_INPUT'
  | 'CATALOG_ENTRY_EXISTS'
  | 'EDITION_NOT_FOUND'
  | 'IDEMPOTENCY_CONFLICT'

export class CatalogError extends Error {
  readonly code: CatalogErrorCode

  constructor(code: CatalogErrorCode, message: string) {
    super(message)
    this.name = 'CatalogError'
    this.code = code
  }
}

export const catalogLimits = {
  defaultLimit: 20,
  maxLimit: 50,
  title: 200,
  query: 200,
  platform: 80,
  format: 80,
  region: 80,
  idempotencyKey: 128,
  editionId: 128,
} as const

export function validateFields(input: unknown, allowed: readonly string[]): void {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some((key) => !allowed.includes(key))) {
    throw new CatalogError('INVALID_INPUT', 'Argumentos inválidos para esta operação.')
  }
}

export function catalogLimit(limit: number | undefined): number {
  if (limit === undefined) return catalogLimits.defaultLimit
  if (!Number.isInteger(limit) || limit < 1 || limit > catalogLimits.maxLimit) {
    throw new CatalogError('INVALID_INPUT', `limit deve ser um inteiro entre 1 e ${catalogLimits.maxLimit}.`)
  }
  return limit
}

export function catalogText(value: string, field: string, maxLength: number): string {
  const clean = typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : ''
  if (!clean || clean.length > maxLength || clean.includes('\0')) {
    throw new CatalogError('INVALID_INPUT', `Valor inválido para ${field}.`)
  }
  return clean
}

// IDs and operation keys are opaque. Preserve their exact value across retries.
export function validateIdentifier(value: string, field: string, maxLength = Infinity): void {
  if (typeof value !== 'string' || !value.trim() || value.trim() !== value ||
      value.includes('\0') || value.length > maxLength) {
    throw new CatalogError('INVALID_INPUT', `Valor inválido para ${field}.`)
  }
}
