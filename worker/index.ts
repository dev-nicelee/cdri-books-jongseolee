import {
  handleBookSearchRequest,
  isBookSearchProxyPath,
} from '../server/book-search-proxy.ts'

// KAKAO_REST_API_KEY는 wrangler secret으로만 읽고, 브라우저 번들에 넣지 않는다.
export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (isBookSearchProxyPath(url.pathname)) {
      return handleBookSearchRequest(request, env.KAKAO_REST_API_KEY)
    }

    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
