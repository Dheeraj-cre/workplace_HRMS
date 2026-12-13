
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { useAuth } from '../features/auth/AuthContext'

import Login from '../features/auth/Login'

import EmployeeList from '../features/employees/EmployeeList'
import AddEmployee from '../features/employees/AddEmployee'
import EditEmployee from '../features/employees/EditEmployee'
import EmployeeProfile from '../features/employees/EmployeeProfile'

import Attendance from '../features/attendance/Attendance'
import LeaveManagement from '../features/leaves/LeaveManagement'
import Payroll from '../features/payroll/Payroll'
import Recruitment from '../features/recruitment/Recruitment'
import Organization from '../features/organization/Organization'
import Performance from '../features/performance/Performance'
import Notifications from '../features/notifications/Notifications'

import ESSDashboard from '../features/ess/ESSDashboard'
import ESSProfile from '../features/ess/ESSProfile'
import ESSAttendance from '../features/ess/ESSAttendance'
import ESSLeaves from '../features/ess/ESSLeaves'
import ESSPayroll from '../features/ess/ESSPayroll'
import ESSGoals from '../features/ess/ESSGoals'

import Dashboard from '../pages/Dashboard'
import ModulePlaceholder from '../pages/ModulePlaceholder'

import ProtectedRoute from '../components/common/ProtectedRoute'
import MainLayout from '../components/layout/MainLayout'

// Role permissions
const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'HR_ADMIN',
  'MANAGER',
]

const HR_ROLES = [
  'SUPER_ADMIN',
  'HR_ADMIN',
]

const SETTINGS_ROLES = [
  'SUPER_ADMIN',
  'HR_ADMIN',
  'EMPLOYEE',
]

// Redirect according to logged-in user role
const HomeRedirect = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="p-10 text-center">
        Checking authentication...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role === 'EMPLOYEE') {
    return <Navigate to="/ess" replace />
  }

  return <Navigate to="/dashboard" replace />
}

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Employee Management */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <EmployeeList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/add"
          element={
            <ProtectedRoute allowedRoles={HR_ROLES}>
              <AddEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/edit/:id"
          element={
            <ProtectedRoute allowedRoles={HR_ROLES}>
              <EditEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employees/:id"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <EmployeeProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Attendance */}
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <Attendance />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Leave Management */}
        <Route
          path="/leaves"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <LeaveManagement />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Payroll */}
        <Route
          path="/payroll"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <Payroll />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Organization */}
        <Route
          path="/organization"
          element={
            <ProtectedRoute allowedRoles={HR_ROLES}>
              <MainLayout>
                <Organization />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Old Departments URL */}
        <Route
          path="/departments"
          element={
            <Navigate to="/organization" replace />
          }
        />

        {/* Recruitment */}
        <Route
          path="/recruitment"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <Recruitment />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Performance */}
        <Route
          path="/performance"
          element={
            <ProtectedRoute allowedRoles={ADMIN_ROLES}>
              <MainLayout>
                <Performance />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Notifications */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute
              allowedRoles={[
                'SUPER_ADMIN',
                'HR_ADMIN',
                'MANAGER',
                'EMPLOYEE',
              ]}
            >
              <MainLayout>
                <Notifications />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Settings - Admin, HR and Employee */}
        {/* ModulePlaceholder already includes MainLayout */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={SETTINGS_ROLES}>
              <ModulePlaceholder />
            </ProtectedRoute>
          }
        />

        {/* Employee Self-Service */}
        <Route
          path="/ess"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ess/profile"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ess/attendance"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSAttendance />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ess/leaves"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSLeaves />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ess/payroll"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSPayroll />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ess/goals"
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MainLayout>
                <ESSGoals />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Unauthorized */}
        <Route
          path="/unauthorized"
          element={
            <h1 className="p-10 text-xl font-bold">
              Access Denied
            </h1>
          }
        />

        {/* Home and Unknown Routes */}
        <Route
          path="/"
          element={<HomeRedirect />}
        />

        <Route
          path="*"
          element={<HomeRedirect />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
