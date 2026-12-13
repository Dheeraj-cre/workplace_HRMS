import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import MainLayout from '../../components/layout/MainLayout'
import { getEmployee, getDepartments, updateEmployee } from './employeeService'

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: 'Male',
  department: '',
  designation: '',
  joiningDate: '',
  employmentType: 'Full-Time',
  address: '',
}

export default function EditEmployee() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      try {
        const [employeeResult, departmentResult] = await Promise.all([
          getEmployee(id),
          getDepartments(),
        ])

        const employee =
          employeeResult.employee || employeeResult.data || employeeResult
        const departmentData =
          departmentResult.departments ||
          departmentResult.data ||
          departmentResult

        if (!isMounted) return

        setDepartments(Array.isArray(departmentData) ? departmentData : [])
        setForm({
          firstName: employee.firstName || '',
          lastName: employee.lastName || '',
          email: employee.email || '',
          phone: employee.phone || '',
          gender: employee.gender || 'Male',
          department:
            employee.department?._id || employee.department || '',
          designation: employee.designation || '',
          joiningDate: employee.joiningDate
            ? employee.joiningDate.substring(0, 10)
            : '',
          employmentType: employee.employmentType || 'Full-Time',
          address: employee.address || '',
        })
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load employee details.',
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [id])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await updateEmployee(id, form)
      navigate(`/employees/${id}`)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to update employee.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <MainLayout>
      {loading ? (
        <p className="p-6">Loading employee...</p>
      ) : (
        <div className="max-w-4xl p-6">
          <h1 className="mb-6 text-2xl font-bold">Edit Employee</h1>

          {error && (
            <p role="alert" className="mb-4 rounded bg-red-100 p-3 text-red-700">
              {error}
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 rounded-xl bg-white p-6 shadow md:grid-cols-2"
          >
            {[
              ['firstName', 'First Name'],
              ['lastName', 'Last Name'],
              ['email', 'Email'],
              ['phone', 'Phone'],
              ['designation', 'Designation'],
            ].map(([name, label]) => (
              <label key={name} className="text-sm font-medium">
                {label}
                <input
                  name={name}
                  type={name === 'email' ? 'email' : 'text'}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </label>
            ))}

            <label className="text-sm font-medium">
              Gender
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border p-2"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Department
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                required
                className="mt-1 w-full rounded-lg border p-2"
              >
                <option value="">Select Department</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Joining Date
              <input
                type="date"
                name="joiningDate"
                value={form.joiningDate}
                onChange={handleChange}
                required
                className="mt-1 w-full rounded-lg border p-2"
              />
            </label>

            <label className="text-sm font-medium">
              Employment Type
              <select
                name="employmentType"
                value={form.employmentType}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border p-2"
              >
                <option>Full-Time</option>
                <option>Part-Time</option>
                <option>Contract</option>
                <option>Intern</option>
              </select>
            </label>

            <label className="text-sm font-medium md:col-span-2">
              Address
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                className="mt-1 w-full rounded-lg border p-2"
              />
            </label>

            <div className="flex gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={() => navigate(`/employees/${id}`)}
                className="rounded-lg border px-5 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </MainLayout>
  )
}
