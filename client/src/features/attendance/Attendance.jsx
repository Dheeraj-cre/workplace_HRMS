import { useEffect, useState } from 'react'
import { getAttendance } from './attendanceService'

function getToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).format(new Date())
}

export default function Attendance() {
  const [records, setRecords] = useState([])
  const [date, setDate] = useState(getToday)
  const [status, setStatus] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrentRequest = true

    async function loadAttendance() {
      setLoading(true)
      setError('')

      try {
        const response = await getAttendance({ date, status })
        if (isCurrentRequest) {
          setRecords(response.data.records || [])
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load attendance records',
          )
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false)
        }
      }
    }

    loadAttendance()

    return () => {
      isCurrentRequest = false
    }
  }, [date, status, refreshKey])

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Attendance Management</h1>
          <p className="text-gray-500">Manage employee attendance records</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-4">
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-label="Filter attendance by date"
          className="rounded-lg border p-2"
        />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter attendance by status"
          className="rounded-lg border p-2"
        >
          <option value="">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Half-Day">Half-Day</option>
          <option value="Leave">Leave</option>
        </select>

        <button
          type="button"
          onClick={() => setRefreshKey((currentKey) => currentKey + 1)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th scope="col" className="p-4">Employee ID</th>
              <th scope="col" className="p-4">Employee Name</th>
              <th scope="col" className="p-4">Check In</th>
              <th scope="col" className="p-4">Check Out</th>
              <th scope="col" className="p-4">Hours</th>
              <th scope="col" className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="p-5 text-center">Loading...</td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-5 text-center">
                  No attendance records found.
                </td>
              </tr>
            ) : (
              records.map((record) => (
                <tr key={record._id} className="border-t">
                  <td className="p-4">{record.employee?.employeeId || '--'}</td>
                  <td className="p-4">
                    {record.employee?.firstName || ''}{' '}
                    {record.employee?.lastName || ''}
                  </td>
                  <td className="p-4">
                    {record.checkIn
                      ? new Date(record.checkIn).toLocaleTimeString()
                      : '--'}
                  </td>
                  <td className="p-4">
                    {record.checkOut
                      ? new Date(record.checkOut).toLocaleTimeString()
                      : '--'}
                  </td>
                  <td className="p-4">{record.totalHours || 0}</td>
                  <td className="p-4">{record.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
