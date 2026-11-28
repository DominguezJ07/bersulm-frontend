import { Outlet } from 'react-router-dom'
import { AnnouncementBar } from './AnnouncementBar'
import { BottomNav } from './BottomNav'
import { Footer } from './Footer'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col pb-[var(--mobile-nav-h,0px)] overflow-x-clip bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <AnnouncementBar />
      <div className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-50 md:order-[-1]">
        <BottomNav />
      </div>
      <main className="min-w-0 flex-1" id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
