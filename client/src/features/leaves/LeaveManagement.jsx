import { useEffect, useState } from 'react'
import { applyForLeave, getLeaves, reviewLeave } from './leaveService'

const initialForm = {
  employeeId: '',
  leaveType: 'Casual',
  startDate: '',
  endDate: '',
  reason: '',
}

export default function LeaveManagement() {
  const [form, setForm] = useState(initialForm)
  const [leaves, setLeaves] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrentRequest = true

    async function loadLeaves() {
      setLoading(true)
      setError('')

      try {
        const response = await getLeaves(
          statusFilter ? { status: statusFilter } : {},
        )

        if (isCurrentRequest) {
          setLeaves(response.data.leaves || [])
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load leave applications',
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadLeaves()

    return () => {
      isCurrentRequest = false
    }
  }, [statusFilter, refreshKey])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleApply(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (form.endDate < form.startDate) {
      setError('End date cannot be before start date.')
      return
    }

    setSubmitting(true)

    try {
      await applyForLeave(form)
      setMessage('Leave application submitted successfully.')
      setForm(initialForm)
      setRefreshKey((currentKey) => currentKey + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to submit leave application',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReview(id, status) {
    const reviewRemarks = window.prompt(
      `Enter remarks for ${status.toLowerCase()}:`,
    )

    if (reviewRemarks === null) return

    setError('')
    setMessage('')

    try {
      await reviewLeave(id, status, reviewRemarks)
      setMessage(`Leave ${status.toLowerCase()} successfully.`)
      setRefreshKey((currentKey) => currentKey + 1)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to review leave',
      )
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Leave Management</h1>
        <p className="text-gray-500">
          Apply for leave and manage employee leave requests.
        </p>
      </div>

      {message && (
        <div role="status" className="rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleApply}
        className="grid grid-cols-1 gap-4 rounded-lg border bg-white p-6 shadow-sm md:grid-cols-2"
      >
        <h2 className="text-lg font-semibold md:col-span-2">Apply for Leave</h2>

        <label className="text-sm font-medium" htmlFor="employeeId">
          Employee MongoDB ID
          <input
            id="employeeId"
            name="employeeId"
            value={form.employeeId}
            onChange={handleChange}
            required
            placeholder="Paste employee ID"
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        <label className="text-sm font-medium" htmlFor="leaveType">
          Leave Type
          <select
            id="leaveType"
            name="leaveType"
            value={form.leaveType}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border p-2"
          >
            <option value="Casual">Casual Leave</option>
            <option value="Sick">Sick Leave</option>
            <option value="Earned">Earned Leave</option>
            <option value="Unpaid">Unpaid Leave</option>
          </select>
        </label>

        <label className="text-sm font-medium" htmlFor="startDate">
          Start Date
          <input
            id="startDate"
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        <label className="text-sm font-medium" htmlFor="endDate">
          End Date
          <input
            id="endDate"
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            min={form.startDate || undefined}
            required
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        <label className="text-sm font-medium md:col-span-2" htmlFor="reason">
          Reason
          <textarea
            id="reason"
            name="reason"
            value={form.reason}
            onChange={handleChange}
            required
            rows={3}
            className="mt-1 w-full rounded-lg border p-2"
            placeholder="Enter reason for leave"
          />
        </label>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap justify-between gap-3">
          <h2 className="text-lg font-semibold">Leave Applications</h2>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter leave applications by status"
            className="rounded-lg border p-2"
          >
            <option value="">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th scope="col" className="p-3">Employee</th>
                <th scope="col" className="p-3">Leave Type</th>
                <th scope="col" className="p-3">Dates</th>
                <th scope="col" className="p-3">Days</th>
                <th scope="col" className="p-3">Reason</th>
                <th scope="col" className="p-3">Status</th>
                <th scope="col" className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-5 text-center">
                    Loading applications...
                  </td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-5 text-center">
                    No leave applications found.
                  </td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr key={leave._id} className="border-t">
                    <td className="p-3">
                      {leave.employee?.firstName} {leave.employee?.lastName}
                      <div className="text-xs text-gray-500">
                        {leave.employee?.employeeId}
                      </div>
                    </td>
                    <td className="p-3">{leave.leaveType}</td>
                    <td className="whitespace-nowrap p-3">
                      {new Date(leave.startDate).toLocaleDateString()}
                      {' - '}
                      {new Date(leave.endDate).toLocaleDateString()}
                    </td>
                    <td className="p-3">{leave.totalDays}</td>
                    <td className="p-3">{leave.reason}</td>
                    <td className="p-3">{leave.status}</td>
                    <td className="p-3">
                      {leave.status === 'Pending' ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleReview(leave._id, 'Approved')}
                            className="font-medium text-green-700"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReview(leave._id, 'Rejected')}
                            className="font-medium text-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400">Reviewed</span>
                      )}
                    </td>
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
