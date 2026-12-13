
import { useState } from 'react'
import {
  Building2,
  Users,
  Bell,
  CalendarDays,
  Wallet,
  Shield,
  UserCircle,
  Lock,
  Save,
} from 'lucide-react'

import MainLayout from '../components/layout/MainLayout'
import { useAuth } from '../features/auth/AuthContext'

const ModulePlaceholder = () => {
  const { user } = useAuth()
  const isEmployee = user?.role === 'EMPLOYEE'

  const [settings, setSettings] = useState({
    companyName: 'PeopleSphere Technologies',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD-MM-YYYY',
    emailNotifications: true,
    leaveNotifications: true,
    attendanceNotifications: true,
  })

  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setSettings((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSave = (event) => {
    event.preventDefault()

    // Frontend demonstration only.
    // Connect these settings to a backend API before production.
    setMessage('Settings updated successfully!')

    setTimeout(() => setMessage(''), 3000)
  }

  const employeeSections = [
    {
      title: 'My Account',
      description: 'Manage your personal account information.',
      icon: UserCircle,
    },
    {
      title: 'Security',
      description: 'Manage your password and account security.',
      icon: Lock,
    },
    {
      title: 'Notifications',
      description: 'Manage your notification preferences.',
      icon: Bell,
    },
  ]

  const adminSections = [
    {
      title: 'Company Settings',
      description: 'Manage company information and preferences.',
      icon: Building2,
    },
    {
      title: 'User Management',
      description: 'Manage employee accounts and user roles.',
      icon: Users,
    },
    {
      title: 'Attendance Settings',
      description: 'Configure attendance and working hours.',
      icon: CalendarDays,
    },
    {
      title: 'Payroll Settings',
      description: 'Manage payroll configuration.',
      icon: Wallet,
    },
    {
      title: 'Security & Access',
      description: 'Manage application access and permissions.',
      icon: Shield,
    },
    {
      title: 'Notifications',
      description: 'Manage system notification preferences.',
      icon: Bell,
    },
  ]

  const sections = isEmployee ? employeeSections : adminSections

  return (
    <MainLayout>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isEmployee ? 'My Settings' : 'System Settings'}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isEmployee
              ? 'Manage your account and personal preferences.'
              : 'Manage your HRMS application configuration.'}
          </p>
        </div>

        {/* Settings Categories */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <div
                key={section.title}
                className="rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon size={23} />
                </div>

                <h2 className="font-semibold text-slate-800">
                  {section.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {section.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Preferences */}
        <form
          onSubmit={handleSave}
          className="rounded-xl border bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            {isEmployee ? 'My Preferences' : 'General Configuration'}
          </h2>

          {!isEmployee && (
            <>
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium">
                  Company Name
                </label>

                <input
                  type="text"
                  name="companyName"
                  value={settings.companyName}
                  onChange={handleChange}
                  className="w-full rounded-lg border p-3 outline-blue-500"
                />
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium">
                  Time Zone
                </label>

                <select
                  name="timezone"
                  value={settings.timezone}
                  onChange={handleChange}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="Asia/Kolkata">
                    India Standard Time (IST)
                  </option>
                  <option value="UTC">UTC</option>
                </select>
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium">
                  Date Format
                </label>

                <select
                  name="dateFormat"
                  value={settings.dateFormat}
                  onChange={handleChange}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                  <option value="MM-DD-YYYY">MM-DD-YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </>
          )}

          <div className="space-y-4">
            <h3 className="font-medium text-slate-700">
              Notification Preferences
            </h3>

            {[
              {
                name: 'emailNotifications',
                label: 'Email Notifications',
              },
              {
                name: 'leaveNotifications',
                label: 'Leave Notifications',
              },
              {
                name: 'attendanceNotifications',
                label: 'Attendance Notifications',
              },
            ].map((item) => (
              <label
                key={item.name}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <span className="text-sm text-slate-700">
                  {item.label}
                </span>

                <input
                  type="checkbox"
                  name={item.name}
                  checked={settings[item.name]}
                  onChange={handleChange}
                  className="h-5 w-5 accent-blue-600"
                />
              </label>
            ))}
          </div>

          {message && (
            <p className="mt-4 text-sm text-green-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Save size={18} />
            Save Preferences
          </button>
        </form>
      </div>
    </MainLayout>
  )
}

export default ModulePlaceholder
