// app/layout.js
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { MobileSidebar } from '@/components/layout/mobile-sidebar'

export const metadata = {
  title: 'Panel Bot Discord',
  description: 'Panel de gestion pour le bot Discord',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen">
            <MobileSidebar />
            <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
              <Sidebar className="flex-1" />
            </div>
            <div className="flex flex-1 flex-col md:pl-64">
              <Header />
              <main className="flex-1 overflow-y-auto p-4">
                {children}
              </main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}