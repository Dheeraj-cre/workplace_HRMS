import { LogOut, Menu, UserCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../features/auth/AuthContext'
import NotificationBell from '../../features/notifications/NotificationBell'

const Header = ({ isSidebarOpen = false, onMenuClick = () => {} }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const isEmployee = user?.role === 'EMPLOYEE'

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="flex min-h-16 w-full items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 shadow-sm sm:px-5 lg:px-6">

      <div className="flex min-w-0 items-center gap-2">

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          aria-controls="hrms-sidebar"
          aria-expanded={isSidebarOpen}
          className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu size={22} />
        </button>

        {/* Page Heading */}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-800 sm:text-base lg:text-lg">
            {isEmployee ? 'Employee Portal' : 'Admin Panel'}
          </h2>

          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {isEmployee
              ? 'Welcome to your employee workspace'
              : 'Manage your organization'}
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-5">

        {/* Notifications */}
        <div className="flex items-center">
          <NotificationBell />
        </div>

        {/* User Profile */}
        <div className="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">

          <UserCircle
            size={29}
            className="shrink-0 text-blue-600 sm:h-8 sm:w-8"
          />

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[130px] truncate text-xs font-semibold text-slate-800 lg:max-w-[180px] lg:text-sm">
              {user?.name || user?.email || 'User'}
            </p>

            <p className="text-[10px] text-slate-500 lg:text-xs">
              {isEmployee ? 'Employee' : user?.role?.replace(/_/g, ' ')}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg p-2 text-red-500 hover:bg-red-50 sm:px-3 sm:py-2"
        >
          <LogOut size={17} />

          <span className="hidden text-xs font-medium sm:inline">
            Logout
          </span>
        </button>

      </div>
    </header>
  )
}

export default Header