import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  saveSalaryStructure,
  generatePayroll,
  getPayroll,
  updatePayrollStatus,
} from './payrollService'
import { downloadPayslip } from './payslipService'

const initialSalary = {
  employeeId: '',
  basicSalary: '',
  hra: '0',
  allowances: '0',
  otherDeductions: '0',
  effectiveFrom: '',
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export default function Payroll() {
  const { user } = useAuth()
  const canManagePayroll = ['SUPER_ADMIN', 'HR_ADMIN'].includes(user?.role)
  const [salary, setSalary] = useState(initialSalary)
  const [employeeId, setEmployeeId] = useState('')
  const [month, setMonth] = useState(String(new Date().getMonth() + 1))
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [records, setRecords] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingSalary, setSavingSalary] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [updatingId, setUpdatingId] = useState('')
  const [downloadingId, setDownloadingId] = useState('')

  useEffect(() => {
    let isCurrentRequest = true

    async function loadPayroll() {
      setLoading(true)
      setError('')

      try {
        const response = await getPayroll({ month, year })
        if (isCurrentRequest) {
          setRecords(response.data.records || [])
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message || 'Unable to load payroll',
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadPayroll()

    return () => {
      isCurrentRequest = false
    }
  }, [month, year, refreshKey])

  function handleSalaryChange(event) {
    const { name, value } = event.target
    setSalary((currentSalary) => ({ ...currentSalary, [name]: value }))
  }

  async function handleSaveSalary(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setSavingSalary(true)

    try {
      await saveSalaryStructure(salary)
      setMessage('Salary structure saved successfully.')
      setSalary(initialSalary)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to save salary structure',
      )
    } finally {
      setSavingSalary(false)
    }
  }

  async function handleGenerate(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setGenerating(true)

    try {
      await generatePayroll({ employeeId, month, year })
      setMessage('Payroll generated successfully.')
      setRefreshKey((currentKey) => currentKey + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to generate payroll',
      )
    } finally {
      setGenerating(false)
    }
  }

  async function handleStatus(id, status) {
    setMessage('')
    setError('')
    setUpdatingId(id)

    try {
      await updatePayrollStatus(id, status)
      setMessage(`Payroll marked as ${status}.`)
      setRefreshKey((currentKey) => currentKey + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to update payroll status',
      )
    } finally {
      setUpdatingId('')
    }
  }

  async function handleDownloadPayslip(payrollId) {
    setError('')
    setDownloadingId(payrollId)

    try {
      const response = await downloadPayslip(payrollId)
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Payslip-${payrollId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to download payslip. Check payroll approval.',
      )
    } finally {
      setDownloadingId('')
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Payroll Management
        </h1>
        <p className="text-gray-500">
          Manage salary structures and monthly payroll.
        </p>
      </div>

      <div
        role="note"
        className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
      >
        Development calculations only. This module does not calculate statutory
        deductions such as PF, ESIC, PT, LWF, TDS, or state-specific taxes. Do not
        use it to process actual salary payments.
      </div>

      {message && (
        <p role="status" className="rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {canManagePayroll && (
        <>
          <form
            onSubmit={handleSaveSalary}
            className="grid grid-cols-1 gap-4 rounded-lg border bg-white p-6 shadow-sm md:grid-cols-2"
          >
            <h2 className="text-lg font-semibold md:col-span-2">
              Employee Salary Structure
            </h2>

            {[
              ['employeeId', 'Employee MongoDB ID', 'text'],
              ['basicSalary', 'Basic Salary (Rs)', 'number'],
              ['hra', 'HRA (Rs)', 'number'],
              ['allowances', 'Other Allowances (Rs)', 'number'],
              ['otherDeductions', 'Other Deductions (Rs)', 'number'],
              ['effectiveFrom', 'Effective From', 'date'],
            ].map(([name, label, type]) => (
              <label key={name} className="text-sm font-medium" htmlFor={name}>
                {label}
                <input
                  id={name}
                  type={type}
                  name={name}
                  value={salary[name]}
                  onChange={handleSalaryChange}
                  min={type === 'number' ? '0' : undefined}
                  step={type === 'number' ? '0.01' : undefined}
                  required={['employeeId', 'basicSalary', 'effectiveFrom'].includes(name)}
                  className="mt-1 w-full rounded-lg border p-2"
                />
              </label>
            ))}

            <button
              type="submit"
              disabled={savingSalary}
              className="rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50 md:col-span-2"
            >
              {savingSalary ? 'Saving...' : 'Save Salary Structure'}
            </button>
          </form>

          <form
            onSubmit={handleGenerate}
            className="flex flex-wrap items-end gap-4 rounded-lg border bg-white p-6 shadow-sm"
          >
            <div>
              <label className="mb-1 block text-sm" htmlFor="payrollEmployeeId">
                Employee MongoDB ID
              </label>
              <input
                id="payrollEmployeeId"
                value={employeeId}
                onChange={(event) => setEmployeeId(event.target.value)}
                required
                className="rounded-lg border p-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm" htmlFor="payrollMonth">
                Month
              </label>
              <select
                id="payrollMonth"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="rounded-lg border p-2"
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {new Date(2000, index).toLocaleString('en', {
                      month: 'long',
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm" htmlFor="payrollYear">
                Year
              </label>
              <input
                id="payrollYear"
                type="number"
                min="2000"
                max="2100"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                required
                className="w-28 rounded-lg border p-2"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate Payroll'}
            </button>
          </form>
        </>
      )}

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Payroll History</h2>
          <button
            type="button"
            onClick={() => setRefreshKey((currentKey) => currentKey + 1)}
            className="rounded-md border px-3 py-2 text-sm hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th scope="col" className="p-3">Employee</th>
                <th scope="col" className="p-3">Period</th>
                <th scope="col" className="p-3">Basic</th>
                <th scope="col" className="p-3">Gross</th>
                <th scope="col" className="p-3">Deductions</th>
                <th scope="col" className="p-3">Net Salary</th>
                <th scope="col" className="p-3">Status</th>
                {canManagePayroll && <th scope="col" className="p-3">Action</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={canManagePayroll ? 8 : 7} className="p-5 text-center">
                    Loading payroll...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={canManagePayroll ? 8 : 7} className="p-5 text-center">
                    No payroll records found.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="border-t">
                    <td className="p-3">
                      {record.employee?.firstName} {record.employee?.lastName}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {String(record.month).padStart(2, '0')}/{record.year}
                    </td>
                    <td className="p-3">{currency.format(record.basicSalary)}</td>
                    <td className="p-3">{currency.format(record.grossSalary)}</td>
                    <td className="p-3">{currency.format(record.otherDeductions)}</td>
                    <td className="p-3 font-semibold">
                      {currency.format(record.netSalary)}
                    </td>
                    <td className="p-3">{record.status}</td>
                    {canManagePayroll && (
                      <td className="p-3">
                        {record.status === 'Draft' ? (
                          <button
                            type="button"
                            disabled={updatingId === record._id}
                            onClick={() => handleStatus(record._id, 'Approved')}
                            className="text-blue-600 disabled:opacity-50"
                          >
                            Approve
                          </button>
                        ) : record.status === 'Approved' ? (
                          <button
                            type="button"
                            disabled={updatingId === record._id}
                            onClick={() => handleStatus(record._id, 'Paid')}
                            className="text-green-600 disabled:opacity-50"
                          >
                            Mark Paid
                          </button>
                        ) : (
                          <span className="text-slate-400">Complete</span>
                        )}
                        {(record.status === 'Approved' || record.status === 'Paid') && (
                          <button
                            type="button"
                            disabled={downloadingId === record._id}
                            onClick={() => handleDownloadPayslip(record._id)}
                            className="ml-3 text-purple-600 disabled:opacity-50"
                          >
                            {downloadingId === record._id
                              ? 'Downloading...'
                              : 'Download Payslip'}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
