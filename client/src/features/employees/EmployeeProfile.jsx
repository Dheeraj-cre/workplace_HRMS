import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteEmployee, getEmployee } from './employeeService'

export default function EmployeeProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadEmployee() {
      try {
        const result = await getEmployee(id)
        if (isMounted) {
          setEmployee(result.employee || result.data || result)
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.message || 'Unable to load employee.',
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadEmployee()

    return () => {
      isMounted = false
    }
  }, [id])

  async function handleDeactivate() {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this employee?',
    )

    if (!confirmed) return

    try {
      setError('')
      await deleteEmployee(id)
      navigate('/employees')
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to deactivate employee.',
      )
    }
  }

  if (loading) {
    return <p className="p-6">Loading profile...</p>
  }

  if (!employee) {
    return (
      <p role="alert" className="p-6 text-red-600">
        {error || 'Employee not found.'}
      </p>
    )
  }

  const details = [
    ['Employee ID', employee.employeeId],
    ['First Name', employee.firstName],
    ['Last Name', employee.lastName],
    ['Email', employee.email],
    ['Phone', employee.phone],
    ['Gender', employee.gender],
    ['Department', employee.department?.name || 'Not assigned'],
    ['Designation', employee.designation],
    ['Joining Date', employee.joiningDate?.substring(0, 10)],
    ['Employment Type', employee.employmentType],
    ['Address', employee.address],
    ['Status', employee.status],
  ]

  return (
    <div className="p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              {employee.firstName} {employee.lastName}
            </h1>
            <p className="text-gray-500">{employee.employeeId}</p>
          </div>

          <div className="flex gap-3">
            <Link
              to={`/employees/edit/${id}`}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              Edit Employee
            </Link>

            {employee.status === 'Active' && (
              <button
                type="button"
                onClick={handleDeactivate}
                className="rounded-lg bg-red-600 px-4 py-2 text-white"
              >
                Deactivate
              </button>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-lg font-semibold">Employee Information</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label}>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="break-words font-medium">
                  {value || 'Not provided'}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Link to="/employees" className="mt-5 inline-block text-blue-600">
          Back to Employees
        </Link>
    </div>
  )
}
