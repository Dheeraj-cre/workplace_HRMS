import { useState } from 'react'

import Sidebar from './Sidebar'
import Header from './Header'

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="h-screen h-[100dvh] overflow-hidden bg-slate-50">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex h-full min-w-0 flex-col overflow-y-auto overflow-x-hidden md:ml-72">

        {/* Fixed while main content scrolls */}
        <div className="sticky top-0 z-30 shrink-0">
          <Header
            isSidebarOpen={isSidebarOpen}
            onMenuClick={() => setIsSidebarOpen(true)}
          />
        </div>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-3 sm:p-5 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  )
}

export default MainLayout