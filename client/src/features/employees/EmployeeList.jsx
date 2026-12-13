
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  Pencil,
  UserX,
  RefreshCw,
  UserPlus,
  X,
  Eye,
  EyeOff,
  CheckCircle,
} from 'lucide-react'

import MainLayout from '../../components/layout/MainLayout'
import api from '../../services/api'
import { deleteEmployee, getEmployees } from './employeeService'

const EmployeeList = () => {
  const navigate = useNavigate()

  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [deletingId, setDeletingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Employee login account states
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [initialPassword, setInitialPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [creatingLogin, setCreatingLogin] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [createdLoginIds, setCreatedLoginIds] = useState([])

  useEffect(() => {
    let isCurrentRequest = true

    const loadEmployees = async () => {
      try {
        setLoading(true)
        setError('')

        const result = await getEmployees({
          search,
          status,
          page,
          limit: 10,
        })

        if (isCurrentRequest) {
          setEmployees(result.employees ?? [])
          setPages(result.pages || 1)
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load employees'
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadEmployees()

    return () => {
      isCurrentRequest = false
    }
  }, [search, status, page, refreshKey])

  // Deactivate employee
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this employee?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)
      setError('')

      await deleteEmployee(id)

      setRefreshKey((currentKey) => currentKey + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to deactivate employee'
      )
    } finally {
      setDeletingId('')
    }
  }

  // Open Create Login modal
  const openLoginModal = (employee) => {
    setSelectedEmployee(employee)
    setInitialPassword('')
    setConfirmPassword('')
    setLoginError('')
    setShowPassword(false)
    setSuccessMessage('')
  }

  // Close Create Login modal
  const closeLoginModal = () => {
    if (creatingLogin) return

    setSelectedEmployee(null)
    setInitialPassword('')
    setConfirmPassword('')
    setLoginError('')
    setShowPassword(false)
  }

  // Create employee login account
  const handleCreateLogin = async (event) => {
    event.preventDefault()

    if (!initialPassword || initialPassword.length < 8) {
      setLoginError('Password must contain at least 8 characters.')
      return
    }

    if (new TextEncoder().encode(initialPassword).length > 72) {
      setLoginError('Password must not exceed 72 bytes.')
      return
    }

    if (initialPassword !== confirmPassword) {
      setLoginError('Passwords do not match.')
      return
    }

    try {
      setCreatingLogin(true)
      setLoginError('')

      const response = await api.post(
        `/employees/${selectedEmployee._id}/create-login`,
        { initialPassword }
      )

      setCreatedLoginIds((previous) => [
        ...previous,
        selectedEmployee._id,
      ])

      setSuccessMessage(
        response.data.message ||
          'Employee login account created successfully.'
      )

      setInitialPassword('')
      setConfirmPassword('')
    } catch (requestError) {
      setLoginError(
        requestError.response?.data?.message ||
          'Unable to create employee login account.'
      )
    } finally {
      setCreatingLogin(false)
    }
  }

  return (
    <MainLayout>
      <div>
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Employee Management
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your organization employees.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/employees/add')}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Employee
          </button>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 flex flex-col gap-4 rounded-lg border bg-white p-5 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search employee name, email or ID..."
              aria-label="Search employees"
              className="w-full rounded-lg border py-3 pl-10 pr-4 outline-blue-500"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by employee status"
            className="rounded-lg border px-4 py-3"
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Resigned">Resigned</option>
          </select>

          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="flex items-center gap-2 rounded-lg border px-4 py-3 hover:bg-slate-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : undefined}
            />
            Refresh
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Employee Table */}
        <div className="overflow-hidden rounded-lg border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-4 text-sm">Employee ID</th>
                  <th className="p-4 text-sm">Name</th>
                  <th className="p-4 text-sm">Email</th>
                  <th className="p-4 text-sm">Department</th>
                  <th className="p-4 text-sm">Designation</th>
                  <th className="p-4 text-sm">Status</th>
                  <th className="p-4 text-sm">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center">
                      Loading employees...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-red-500">
                      Employees could not be loaded.
                    </td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">
                      No employees found.
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => {
                    const loginCreated = createdLoginIds.includes(
                      employee._id
                    )

                    return (
                      <tr
                        key={employee._id}
                        className="border-t hover:bg-slate-50"
                      >
                        <td className="p-4 text-sm font-medium">
                          {employee.employeeId}
                        </td>

                        <td className="p-4 text-sm">
                          {employee.firstName} {employee.lastName}
                        </td>

                        <td className="p-4 text-sm">
                          {employee.email}
                        </td>

                        <td className="p-4 text-sm">
                          {employee.department?.name || '-'}
                        </td>

                        <td className="p-4 text-sm">
                          {employee.designation}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              employee.status === 'Active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {employee.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">

                            <Link
                              to={`/employees/${employee._id}`}
                              className="whitespace-nowrap text-blue-600 hover:underline"
                            >
                              View Profile
                            </Link>

                            <button
                              type="button"
                              title="Edit Employee"
                              aria-label={`Edit ${employee.firstName}`}
                              onClick={() =>
                                navigate(`/employees/edit/${employee._id}`)
                              }
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              type="button"
                              title="Deactivate Employee"
                              aria-label={`Deactivate ${employee.firstName}`}
                              onClick={() => handleDelete(employee._id)}
                              className="text-red-500 hover:text-red-700 disabled:opacity-40"
                              disabled={
                                employee.status !== 'Active' ||
                                deletingId === employee._id
                              }
                            >
                              <UserX size={18} />
                            </button>

                            {/* Create Login Account */}
                            {loginCreated ? (
                              <span
                                className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-green-600"
                                title="Login account created during this session"
                              >
                                <CheckCircle size={17} />
                                Created
                              </span>
                            ) : (
                              <button
                                type="button"
                                title="Create Login Account"
                                aria-label={`Create login for ${employee.firstName}`}
                                disabled={employee.status !== 'Active'}
                                onClick={() => openLoginModal(employee)}
                                className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-indigo-600 hover:text-indigo-800 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <UserPlus size={18} />
                                <span>Login</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t p-5">
            <p className="text-sm text-slate-500">
              Page {page} of {pages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((currentPage) => currentPage - 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= pages || loading}
                onClick={() => setPage((currentPage) => currentPage + 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Login Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Create Login Account
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Employee self-service access
                </p>
              </div>

              <button
                type="button"
                onClick={closeLoginModal}
                disabled={creatingLogin}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {successMessage ? (
              <div className="space-y-4">
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <CheckCircle
                    size={42}
                    className="mx-auto mb-3 text-green-600"
                  />

                  <h3 className="font-semibold text-green-700">
                    Account Created Successfully!
                  </h3>

                  <p className="mt-2 text-sm text-green-700">
                    {successMessage}
                  </p>
                </div>

                <div className="rounded-lg border p-4 text-sm">
                  <p>
                    <strong>Name:</strong>{' '}
                    {selectedEmployee.firstName}{' '}
                    {selectedEmployee.lastName}
                  </p>

                  <p className="mt-2">
                    <strong>Email:</strong>{' '}
                    {selectedEmployee.email}
                  </p>

                  <p className="mt-2">
                    <strong>Role:</strong> EMPLOYEE
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeLoginModal}
                  className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateLogin} className="space-y-4">

                <div className="rounded-lg bg-slate-50 p-4 text-sm">
                  <p>
                    <strong>Employee:</strong>{' '}
                    {selectedEmployee.firstName}{' '}
                    {selectedEmployee.lastName}
                  </p>

                  <p className="mt-2">
                    <strong>Email:</strong>{' '}
                    {selectedEmployee.email}
                  </p>

                  <p className="mt-2">
                    <strong>Role:</strong> EMPLOYEE
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Initial Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={initialPassword}
                      onChange={(event) =>
                        setInitialPassword(event.target.value)
                      }
                      placeholder="Enter initial password"
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      required
                      className="w-full rounded-lg border px-4 py-3 pr-12 outline-blue-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-3 text-slate-500"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Minimum 8 characters. Maximum 72 bytes.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Confirm initial password"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-lg border px-4 py-3 outline-blue-500"
                  />
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                  >
                    {loginError}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeLoginModal}
                    disabled={creatingLogin}
                    className="flex-1 rounded-lg border py-3 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={creatingLogin}
                    className="flex-1 rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {creatingLogin ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </MainLayout>
  )
}

export default EmployeeList
