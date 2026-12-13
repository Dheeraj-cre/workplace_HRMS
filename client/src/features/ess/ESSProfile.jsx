
import { useEffect, useState } from "react";
import { getMyProfile } from "./essService";

function ESSProfile() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyProfile()
      .then((result) => setEmployee(result.employee))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load profile")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading profile...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!employee) return <div className="p-6">Profile not found.</div>;

  const fields = [
    ["Employee ID", employee.employeeId],
    ["First Name", employee.firstName],
    ["Last Name", employee.lastName],
    ["Email", employee.email],
    ["Phone", employee.phone],
    ["Gender", employee.gender],
    ["Designation", employee.designation],
    ["Department", employee.department?.name],
    ["Branch", employee.branch?.name],
    ["Employment Type", employee.employmentType],
    ["Joining Date", employee.joiningDate?.slice(0, 10)],
    ["Status", employee.status],
    ["Address", employee.address],
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <div className="bg-white border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(([label, value]) => (
          <div key={label}>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="font-medium mt-1">{value || "Not provided"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ESSProfile;
