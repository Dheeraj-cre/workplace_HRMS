
import { useEffect, useState } from "react";
import {
  getMyAttendance,
  checkIn,
  checkOut,
} from "./essService";

function ESSAttendance() {
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const loadAttendance = async () => {
    const result = await getMyAttendance();
    const data = result.attendance || [];
    setRecords(data);
    setTodayRecord(data.find((item) => item.date === today) || null);
  };

  useEffect(() => {
    loadAttendance()
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load attendance")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (action) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = action === "in" ? await checkIn() : await checkOut();

      setMessage(result.message);
      await loadAttendance();
    } catch (err) {
      setError(err.response?.data?.message || "Attendance action failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6">Loading attendance...</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">My Attendance</h1>

      {error && <p className="p-3 bg-red-50 text-red-700 rounded-lg">{error}</p>}
      {message && (
        <p className="p-3 bg-green-50 text-green-700 rounded-lg">{message}</p>
      )}

      <div className="bg-white border rounded-xl p-6">
        <p className="text-gray-500 text-sm">Today's date (India)</p>
        <h2 className="text-xl font-semibold mt-1">{today}</h2>

        <div className="flex flex-wrap gap-3 mt-5">
          <button
            disabled={saving || Boolean(todayRecord?.checkIn)}
            onClick={() => handleAction("in")}
            className="px-5 py-2 rounded-lg bg-green-600 text-white disabled:opacity-50"
          >
            {saving ? "Please wait..." : "Check In"}
          </button>

          <button
            disabled={saving || !todayRecord?.checkIn || Boolean(todayRecord?.checkOut)}
            onClick={() => handleAction("out")}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50"
          >
            Check Out
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <Info label="Check In" value={todayRecord?.checkIn
            ? new Date(todayRecord.checkIn).toLocaleTimeString("en-IN")
            : "Not checked in"} />

          <Info label="Check Out" value={todayRecord?.checkOut
            ? new Date(todayRecord.checkOut).toLocaleTimeString("en-IN")
            : "Not checked out"} />

          <Info label="Total Hours" value={
            todayRecord?.totalHours != null
              ? `${todayRecord.totalHours} hours`
              : "—"
          } />
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Date</th>
              <th className="p-4">Check In</th>
              <th className="p-4">Check Out</th>
              <th className="p-4">Hours</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record._id} className="border-t">
                <td className="p-4">{record.date}</td>
                <td className="p-4">
                  {record.checkIn
                    ? new Date(record.checkIn).toLocaleTimeString("en-IN")
                    : "—"}
                </td>
                <td className="p-4">
                  {record.checkOut
                    ? new Date(record.checkOut).toLocaleTimeString("en-IN")
                    : "—"}
                </td>
                <td className="p-4">{record.totalHours ?? "—"}</td>
                <td className="p-4">{record.status}</td>
              </tr>
            ))}

            {records.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold mt-1">{value}</p>
    </div>
  );
}

export default ESSAttendance;
