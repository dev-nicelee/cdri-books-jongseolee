import { isFiniteNumber, isRecord, isStringArray } from '@/shared/lib'
import type { KakaoBookDocument, KakaoBookSearchResponse } from '../model/types'

export function parseKakaoBookSearchResponse(
  value: unknown,
): KakaoBookSearchResponse {
  if (!isKakaoBookSearchResponse(value)) {
    throw new Error('검색 응답을 읽지 못했어요')
  }

  return value
}

function isKakaoBookSearchResponse(
  value: unknown,
): value is KakaoBookSearchResponse {
  if (!isRecord(value) || !isRecord(value.meta) || !Array.isArray(value.documents)) {
    return false
  }

  return (
    isFiniteNumber(value.meta.total_count) &&
    isFiniteNumber(value.meta.pageable_count) &&
    typeof value.meta.is_end === 'boolean' &&
    value.documents.every(isKakaoBookDocument)
  )
}

function isKakaoBookDocument(value: unknown): value is KakaoBookDocument {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.title === 'string' &&
    typeof value.contents === 'string' &&
    typeof value.url === 'string' &&
    typeof value.isbn === 'string' &&
    typeof value.datetime === 'string' &&
    isStringArray(value.authors) &&
    typeof value.publisher === 'string' &&
    isStringArray(value.translators) &&
    isFiniteNumber(value.price) &&
    isFiniteNumber(value.sale_price) &&
    typeof value.thumbnail === 'string' &&
    typeof value.status === 'string'
  )
}
