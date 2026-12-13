import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../../components/layout/MainLayout'
import { createEmployee, getDepartments } from './employeeService'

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

const AddEmployee = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [departments, setDepartments] = useState([])
  const [loadingDepartments, setLoadingDepartments] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadDepartments = async () => {
      try {
        const response = await getDepartments()
        if (isMounted) {
          setDepartments(response.departments ?? [])
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load departments. Please try again.',
          )
        }
      } finally {
        if (isMounted) {
          setLoadingDepartments(false)
        }
      }
    }

    loadDepartments()

    return () => {
      isMounted = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await createEmployee(form)
      navigate('/employees')
    } catch (requestError) {
      const response = requestError.response?.data
      const validationMessages = response?.errors
        ?.map(({ field, message }) => `${field}: ${message}`)
        .join('; ')

      setError(
        validationMessages ||
          response?.message ||
          'Unable to create employee. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClassName =
    'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100'
  const labelClassName = 'block text-sm font-medium text-slate-700'

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Add Employee</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the employee details below.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClassName} htmlFor="firstName">
                First name
              </label>
              <input
                className={inputClassName}
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                minLength={2}
                maxLength={50}
                autoComplete="given-name"
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="lastName">
                Last name
              </label>
              <input
                className={inputClassName}
                id="lastName"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                minLength={1}
                maxLength={50}
                autoComplete="family-name"
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="email">
                Email address
              </label>
              <input
                className={inputClassName}
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="phone">
                Phone number
              </label>
              <input
                className={inputClassName}
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                title="Enter a 10-digit phone number starting with 6–9"
                autoComplete="tel"
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="gender">
                Gender
              </label>
              <select
                className={inputClassName}
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className={labelClassName} htmlFor="department">
                Department
              </label>
              <select
                className={inputClassName}
                id="department"
                name="department"
                value={form.department}
                onChange={handleChange}
                disabled={loadingDepartments || departments.length === 0}
                required
              >
                <option value="">
                  {loadingDepartments
                    ? 'Loading departments…'
                    : 'Select a department'}
                </option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </select>
              {!loadingDepartments && departments.length === 0 && (
                <p className="mt-1 text-xs text-amber-700">
                  No active departments are available.
                </p>
              )}
            </div>

            <div>
              <label className={labelClassName} htmlFor="designation">
                Designation
              </label>
              <input
                className={inputClassName}
                id="designation"
                name="designation"
                value={form.designation}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="joiningDate">
                Joining date
              </label>
              <input
                className={inputClassName}
                id="joiningDate"
                name="joiningDate"
                type="date"
                value={form.joiningDate}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="employmentType">
                Employment type
              </label>
              <select
                className={inputClassName}
                id="employmentType"
                name="employmentType"
                value={form.employmentType}
                onChange={handleChange}
                required
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClassName} htmlFor="address">
                Address
              </label>
              <textarea
                className={inputClassName}
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                maxLength={300}
                rows={3}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => navigate('/employees')}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loadingDepartments || departments.length === 0}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  )
}

export default AddEmployee
