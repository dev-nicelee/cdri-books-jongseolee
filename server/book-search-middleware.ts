import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  handleBookSearchRequest,
  isBookSearchProxyPath,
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
    const url = URL.parse(req.url ?? '/', 'http://localhost')

    if (!url || !isBookSearchProxyPath(url.pathname)) {
      next()
      return
    }

    const request = new Request(url, {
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
