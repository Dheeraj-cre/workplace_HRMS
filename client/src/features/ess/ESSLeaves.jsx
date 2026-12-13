
import { useEffect, useState } from "react";
import { getMyLeaves, applyMyLeave } from "./essService";

const initialForm = {
  leaveType: "Casual",
  startDate: "",
  endDate: "",
  reason: "",
};

function ESSLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadLeaves = async () => {
    const result = await getMyLeaves();
    setLeaves(result.leaves || []);
  };

  useEffect(() => {
    loadLeaves()
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load leave history")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await applyMyLeave(form);

      setMessage(result.message);
      setForm(initialForm);
      await loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || "Leave application failed");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) return <div className="p-6">Loading leave requests...</div>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Leave Management</h1>

      {error && <p className="p-3 bg-red-50 text-red-700 rounded-lg">{error}</p>}
      {message && (
        <p className="p-3 bg-green-50 text-green-700 rounded-lg">{message}</p>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <h2 className="font-semibold text-lg md:col-span-2">
          Apply for Leave
        </h2>

        <select
          className={inputClass}
          value={form.leaveType}
          onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
        >
          <option>Casual</option>
          <option>Sick</option>
          <option>Earned</option>
          <option>Unpaid</option>
        </select>

        <input
          type="date"
          required
          className={inputClass}
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
        />

        <input
          type="date"
          required
          min={form.startDate || undefined}
          className={inputClass}
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
        />

        <textarea
          required
          placeholder="Reason for leave"
          className={`${inputClass} md:col-span-2`}
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
        />

        <button
          disabled={saving}
          className="md:col-span-2 justify-self-end px-5 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50"
        >
          {saving ? "Submitting..." : "Submit Leave Request"}
        </button>
      </form>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <h2 className="font-semibold p-5">My Leave History</h2>

        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Type</th>
              <th className="p-4">From</th>
              <th className="p-4">To</th>
              <th className="p-4">Days</th>
              <th className="p-4">Reason</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => (
              <tr key={leave._id} className="border-t">
                <td className="p-4">{leave.leaveType}</td>
                <td className="p-4">
                  {new Date(leave.startDate).toLocaleDateString("en-IN")}
                </td>
                <td className="p-4">
                  {new Date(leave.endDate).toLocaleDateString("en-IN")}
                </td>
                <td className="p-4">{leave.totalDays}</td>
                <td className="p-4">{leave.reason}</td>
                <td className="p-4">{leave.status}</td>
              </tr>
            ))}

            {leaves.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  No leave applications yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ESSLeaves;
