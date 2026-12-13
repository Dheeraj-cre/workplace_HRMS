
import { useEffect, useState } from "react";
import api from "../../services/api";
import { getMyPayroll } from "./essService";

function ESSPayroll() {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyPayroll()
      .then((result) => setPayroll(result.payroll || []))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load payslips")
      )
      .finally(() => setLoading(false));
  }, []);

  const downloadPayslip = async (id, month, year) => {
    try {
      const response = await api.get(`/payslips/${id}/download`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = `Payslip_${month}_${year}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || "Payslip download failed");
    }
  };

  if (loading) return <div className="p-6">Loading payslips...</div>;

  return (
    <div className="p-6 space-y-5">
      <h1 className="text-2xl font-bold">My Payslips</h1>

      {error && <p className="p-3 bg-red-50 text-red-700 rounded-lg">{error}</p>}

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Month</th>
              <th className="p-4">Year</th>
              <th className="p-4">Gross Salary</th>
              <th className="p-4">Net Salary</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {payroll.map((item) => (
              <tr key={item._id} className="border-t">
                <td className="p-4">{item.month}</td>
                <td className="p-4">{item.year}</td>
                <td className="p-4">
                  ₹{Number(item.grossSalary).toLocaleString("en-IN")}
                </td>
                <td className="p-4 font-semibold">
                  ₹{Number(item.netSalary).toLocaleString("en-IN")}
                </td>
                <td className="p-4">{item.status}</td>
                <td className="p-4">
                  <button
                    onClick={() =>
                      downloadPayslip(item._id, item.month, item.year)
                    }
                    className="text-blue-600 hover:underline"
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))}

            {payroll.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  No approved payslips available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ESSPayroll;
