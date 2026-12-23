import { AppLayout } from '@/app/layouts/app-layout'
import { QueryProvider } from '@/app/providers/query-provider'
import '@/app/styles/global.css'

export function App() {
  return (
    <QueryProvider>
      <AppLayout>
        <p>기능 화면은 이후 작업에서 구현합니다.</p>
      </AppLayout>
    </QueryProvider>
  )
}
