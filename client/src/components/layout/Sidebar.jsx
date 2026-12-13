
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  Building2,
  ChartNoAxesCombined,
  Settings,
  BriefcaseBusiness,
  UserCircle,
  Bell,
  Target,
  X,
} from 'lucide-react'

import { useAuth } from '../../features/auth/AuthContext'

const adminMenuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Employees', path: '/employees', icon: Users },
  { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
  { name: 'Leave Management', path: '/leaves', icon: CalendarDays },
  { name: 'Payroll', path: '/payroll', icon: Wallet },
  { name: 'Organization', path: '/organization', icon: Building2 },
  { name: 'Performance', path: '/performance', icon: ChartNoAxesCombined },
  { name: 'Recruitment', path: '/recruitment', icon: BriefcaseBusiness },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Settings', path: '/settings', icon: Settings },
]

const employeeMenuItems = [
  { name: 'My Dashboard', path: '/ess', icon: LayoutDashboard },
  { name: 'My Profile', path: '/ess/profile', icon: UserCircle },
  { name: 'My Attendance', path: '/ess/attendance', icon: CalendarCheck },
  { name: 'My Leaves', path: '/ess/leaves', icon: CalendarDays },
  { name: 'My Payroll', path: '/ess/payroll', icon: Wallet },
  { name: 'My Goals', path: '/ess/goals', icon: Target },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Settings', path: '/settings', icon: Settings },
]

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth()

  const isEmployee = user?.role === 'EMPLOYEE'

  const menuItems = isEmployee
    ? employeeMenuItems
    : adminMenuItems.filter((item) => {
        if (user?.role === 'MANAGER') {
          return !['/organization', '/settings'].includes(item.path)
        }
        return true
      })

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-screen w-72 max-w-[85vw] flex-col
          bg-slate-900 text-white shadow-xl
          transition-transform duration-300 ease-in-out
          md:w-64 md:max-w-none md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-700 px-5 py-6 sm:px-6">
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">
              People<span className="text-blue-400">Work</span>
            </h1>

            <p className="mt-1 text-xs text-slate-400">
              {isEmployee
                ? 'Employee Self-Service'
                : 'Human Resource Management System'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-4 px-2 text-xs uppercase tracking-wider text-slate-500">
            {isEmployee ? 'Employee Menu' : 'Main Menu'}
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={
                    item.path === '/ess' ||
                    item.path === '/dashboard'
                  }
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon size={19} className="shrink-0" />

                  <span className="text-sm font-medium">
                    {item.name}
                  </span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-700 px-6 py-4">
          <p className="text-xs text-slate-500">
            PeopleSphere HRMS v1.0
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
