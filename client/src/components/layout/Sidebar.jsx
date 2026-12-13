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

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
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
      <div
        onClick={onClose}
        className={`
          fixed inset-0 z-40 bg-black/50 md:hidden
          ${isOpen ? 'block' : 'hidden'}
        `}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        id="hrms-sidebar"
        aria-label="Main navigation"
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-[100dvh] w-72 max-w-[85vw]
          flex-col overflow-hidden
          bg-slate-900 text-white shadow-xl
          md:visible md:translate-x-0
          ${isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-700 px-5 py-5">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">
              Workplace<span className="text-blue-400">HRMS</span>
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
            aria-label="Close sidebar"
            className="shrink-0 rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          <p className="mb-4 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {isEmployee ? 'Employee Menu' : 'Main Menu'}
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/ess' || item.path === '/dashboard'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon size={20} className="shrink-0" />

                  <span className="text-sm font-medium">
                    {item.name}
                  </span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-700 px-5 py-4">
          <p className="text-xs text-slate-500">
            Workplace HRMS v1.0
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar