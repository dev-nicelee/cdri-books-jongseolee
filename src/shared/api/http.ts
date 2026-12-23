export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

export async function getJson(
  url: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const response = await fetch(url, signal ? { signal } : undefined)

  if (!response.ok) {
    throw new HttpError(response.status, '요청에 실패했어요')
  }

  const data: unknown = await response.json()
  return data
}
