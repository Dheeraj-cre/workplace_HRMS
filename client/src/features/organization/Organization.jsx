import { useEffect, useState } from 'react'
import {
  createBranch,
  createDepartment,
  getBranches,
  getDepartments,
  getOrganizationEmployees,
  updateEmployeeOrganization,
} from './organizationService'

const initialDepartment = { name: '', code: '', description: '' }
const initialBranch = {
  name: '',
  branchCode: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
}
const initialAssignment = {
  employeeId: '',
  department: '',
  branch: '',
  reportingManager: '',
}

export default function Organization() {
  const [departments, setDepartments] = useState([])
  const [branches, setBranches] = useState([])
  const [employees, setEmployees] = useState([])
  const [departmentForm, setDepartmentForm] = useState(initialDepartment)
  const [branchForm, setBranchForm] = useState(initialBranch)
  const [assignment, setAssignment] = useState(initialAssignment)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrentRequest = true

    async function loadOrganizationData() {
      setLoading(true)
      setError('')

      try {
        const [departmentResponse, branchResponse, employeeResponse] =
          await Promise.all([
            getDepartments(),
            getBranches(),
            getOrganizationEmployees(),
          ])

        if (!isCurrentRequest) return

        setDepartments(departmentResponse.data.departments || [])
        setBranches(branchResponse.data.branches || [])
        setEmployees(employeeResponse.data.employees || [])
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load organization data.',
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadOrganizationData()

    return () => {
      isCurrentRequest = false
    }
  }, [refreshKey])

  function handleDepartmentChange(event) {
    const { name, value } = event.target
    setDepartmentForm((current) => ({ ...current, [name]: value }))
  }

  function handleBranchChange(event) {
    const { name, value } = event.target
    setBranchForm((current) => ({ ...current, [name]: value }))
  }

  function handleAssignmentChange(event) {
    const { name, value } = event.target
    setAssignment((current) => ({ ...current, [name]: value }))
  }

  async function handleCreateDepartment(event) {
    event.preventDefault()
    setSaving('department')
    setError('')
    setMessage('')

    try {
      await createDepartment(departmentForm)
      setDepartmentForm(initialDepartment)
      setMessage('Department created successfully.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to create department.',
      )
    } finally {
      setSaving('')
    }
  }

  async function handleCreateBranch(event) {
    event.preventDefault()
    setSaving('branch')
    setError('')
    setMessage('')

    try {
      await createBranch(branchForm)
      setBranchForm(initialBranch)
      setMessage('Branch created successfully.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to create branch.',
      )
    } finally {
      setSaving('')
    }
  }

  async function handleAssignEmployee(event) {
    event.preventDefault()
    setSaving('assignment')
    setError('')
    setMessage('')

    try {
      await updateEmployeeOrganization(assignment.employeeId, {
        department: assignment.department,
        branch: assignment.branch || null,
        reportingManager: assignment.reportingManager || null,
      })
      setMessage('Employee organization updated successfully.')
      setRefreshKey((key) => key + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update employee organization.',
      )
    } finally {
      setSaving('')
    }
  }

  const inputClassName =
    'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100'
  const labelClassName = 'block text-sm font-medium text-slate-700'

  return (
    <div className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">
          Organization Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage departments, office branches, and employee reporting structure.
        </p>
      </header>

      {message && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <form
          onSubmit={handleCreateDepartment}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Create Department</h2>
          <label className={labelClassName} htmlFor="departmentName">
            Department name
            <input
              id="departmentName"
              name="name"
              value={departmentForm.name}
              onChange={handleDepartmentChange}
              required
              className={inputClassName}
            />
          </label>
          <label className={labelClassName} htmlFor="departmentCode">
            Department code
            <input
              id="departmentCode"
              name="code"
              value={departmentForm.code}
              onChange={handleDepartmentChange}
              className={inputClassName}
            />
          </label>
          <label className={labelClassName} htmlFor="departmentDescription">
            Description
            <textarea
              id="departmentDescription"
              name="description"
              value={departmentForm.description}
              onChange={handleDepartmentChange}
              rows={2}
              className={inputClassName}
            />
          </label>
          <button
            type="submit"
            disabled={saving === 'department'}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving === 'department' ? 'Creating...' : 'Create Department'}
          </button>
        </form>

        <form
          onSubmit={handleCreateBranch}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Create Office Branch</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className={labelClassName} htmlFor="branchName">
              Branch name
              <input
                id="branchName"
                name="name"
                value={branchForm.name}
                onChange={handleBranchChange}
                required
                className={inputClassName}
              />
            </label>
            <label className={labelClassName} htmlFor="branchCode">
              Branch code
              <input
                id="branchCode"
                name="branchCode"
                value={branchForm.branchCode}
                onChange={handleBranchChange}
                required
                className={inputClassName}
              />
            </label>
          </div>
          <label className={labelClassName} htmlFor="branchAddress">
            Address
            <input
              id="branchAddress"
              name="address"
              value={branchForm.address}
              onChange={handleBranchChange}
              required
              className={inputClassName}
            />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ['city', 'City'],
              ['state', 'State'],
              ['pinCode', '6-digit PIN code'],
            ].map(([name, label]) => (
              <label key={name} className={labelClassName} htmlFor={`branch-${name}`}>
                {label}
                <input
                  id={`branch-${name}`}
                  name={name}
                  value={branchForm[name]}
                  onChange={handleBranchChange}
                  required
                  maxLength={name === 'pinCode' ? 6 : undefined}
                  inputMode={name === 'pinCode' ? 'numeric' : undefined}
                  pattern={name === 'pinCode' ? '[0-9]{6}' : undefined}
                  className={inputClassName}
                />
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={saving === 'branch'}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving === 'branch' ? 'Creating...' : 'Create Branch'}
          </button>
        </form>
      </div>

      <form
        onSubmit={handleAssignEmployee}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold">Assign Organization</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className={labelClassName} htmlFor="assignmentEmployee">
            Employee
            <select
              id="assignmentEmployee"
              name="employeeId"
              value={assignment.employeeId}
              onChange={handleAssignmentChange}
              required
              disabled={loading}
              className={inputClassName}
            >
              <option value="">Select employee</option>
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.firstName} {employee.lastName} ({employee.employeeId})
                </option>
              ))}
            </select>
          </label>
          <label className={labelClassName} htmlFor="assignmentDepartment">
            Department
            <select
              id="assignmentDepartment"
              name="department"
              value={assignment.department}
              onChange={handleAssignmentChange}
              required
              disabled={loading}
              className={inputClassName}
            >
              <option value="">Select department</option>
              {departments
                .filter((department) => department.isActive)
                .map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
            </select>
          </label>
          <label className={labelClassName} htmlFor="assignmentBranch">
            Branch
            <select
              id="assignmentBranch"
              name="branch"
              value={assignment.branch}
              onChange={handleAssignmentChange}
              disabled={loading}
              className={inputClassName}
            >
              <option value="">No branch</option>
              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name} ({branch.city})
                </option>
              ))}
            </select>
          </label>
          <label className={labelClassName} htmlFor="assignmentManager">
            Reporting manager
            <select
              id="assignmentManager"
              name="reportingManager"
              value={assignment.reportingManager}
              onChange={handleAssignmentChange}
              disabled={loading || !assignment.employeeId}
              className={inputClassName}
            >
              <option value="">No reporting manager</option>
              {employees
                .filter((employee) => employee._id !== assignment.employeeId)
                .map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.firstName} {employee.lastName} ({employee.employeeId})
                  </option>
                ))}
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={saving === 'assignment' || loading || employees.length === 0}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving === 'assignment' ? 'Saving...' : 'Save Assignment'}
        </button>
      </form>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold">Employee Organization</h2>
          <p className="mt-1 text-sm text-slate-500">
            Active employees and their current department, branch, and manager.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="p-4 text-sm">Employee</th>
                <th scope="col" className="p-4 text-sm">Designation</th>
                <th scope="col" className="p-4 text-sm">Department</th>
                <th scope="col" className="p-4 text-sm">Branch</th>
                <th scope="col" className="p-4 text-sm">Reporting Manager</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-5 text-center">Loading employees...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-5 text-center text-slate-500">
                    No active employees found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee._id} className="border-t">
                    <td className="p-4 text-sm">
                      {employee.firstName} {employee.lastName}
                      <div className="text-xs text-slate-500">{employee.employeeId}</div>
                    </td>
                    <td className="p-4 text-sm">{employee.designation || '-'}</td>
                    <td className="p-4 text-sm">{employee.department?.name || '-'}</td>
                    <td className="p-4 text-sm">
                      {employee.branch?.name
                        ? `${employee.branch.name} (${employee.branch.city})`
                        : '-'}
                    </td>
                    <td className="p-4 text-sm">
                      {employee.reportingManager
                        ? `${employee.reportingManager.firstName} ${employee.reportingManager.lastName}`
                        : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
