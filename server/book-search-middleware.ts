import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  BOOK_SEARCH_PROXY_PATH,
  handleBookSearchRequest,
} from './book-search-proxy.ts'

export function createBookSearchProxyMiddleware(
  getApiKey: () => string,
  fetchImpl: typeof fetch = fetch,
) {
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const requestUrl = req.url ?? ''

    if (!requestUrl.startsWith(BOOK_SEARCH_PROXY_PATH)) {
      next()
      return
    }

    const request = new Request(new URL(requestUrl, 'http://localhost'), {
      method: req.method ?? 'GET',
    })
    const response = await handleBookSearchRequest(
      request,
      getApiKey(),
      fetchImpl,
    )

    res.statusCode = response.status
    const contentType = response.headers.get('content-type')
    if (contentType) {
      res.setHeader('content-type', contentType)
    }
    res.end(await response.text())
  }
}
