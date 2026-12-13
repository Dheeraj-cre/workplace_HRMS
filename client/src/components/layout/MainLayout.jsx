
import Sidebar from './Sidebar'
import Header from './Header'

const MainLayout = ({ children }) => {
  return (
    <div className="h-screen overflow-hidden bg-slate-50">
      <Sidebar />

      {/* Main Content Area */}
      <div className="ml-64 flex h-screen min-w-0 flex-col overflow-y-auto">

        {/* Fixed while main content scrolls */}
        <div className="sticky top-0 z-30 shrink-0">
          <Header />
        </div>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-8">
          {children}
        </main>

      </div>
    </div>
  )
}

export default MainLayout
