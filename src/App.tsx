import { createBrowserRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/auth/AuthProvider'
import { RequireAuth } from '@/auth/RequireAuth'
import { Toaster } from '@/components/ui/sonner'
import { LanguageSelectPage } from '@/pages/LanguageSelectPage'
import { LoginPage } from '@/pages/LoginPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        lazy: async () => ({ Component: (await import('@/components/AppLayout')).AppLayout }),
        children: [
          { index: true, element: <LanguageSelectPage /> },
          {
            path: 'clasificacion',
            lazy: async () => ({ Component: (await import('@/pages/LeaderboardPage')).LeaderboardPage }),
          },
          // Language pages pull in the word lists and hanzi-writer, so they load on demand.
          {
            path: ':lang',
            lazy: async () => ({ Component: (await import('@/pages/LanguageHomePage')).LanguageHomePage }),
          },
          {
            path: ':lang/leccion/:lessonId',
            lazy: async () => ({ Component: (await import('@/pages/LessonPage')).LessonPage }),
          },
          {
            path: ':lang/test/:unitId',
            lazy: async () => ({ Component: (await import('@/pages/UnitTestPage')).UnitTestPage }),
          },
          {
            path: ':lang/:mode',
            lazy: async () => ({ Component: (await import('@/pages/StudyPage')).StudyPage }),
          },
        ],
      },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      {/* Top on phones so toasts never cover the answer buttons at the bottom. */}
      <Toaster
        position="top-center"
        offset={{ top: 'calc(env(safe-area-inset-top) + 1rem)' }}
        mobileOffset={{ top: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      />
    </AuthProvider>
  )
}
