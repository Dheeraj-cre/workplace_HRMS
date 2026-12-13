
import { useEffect, useState } from "react";
import {
  User,
  CalendarCheck,
  FileText,
  Target,
  Clock,
  CheckCircle,
} from "lucide-react";

import {
  getMyProfile,
  getMyAttendance,
  getMyLeaves,
  getMyPayroll,
  getMyGoals,
} from "./essService";

function ESSDashboard() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const results = await Promise.all([
          getMyProfile(),
          getMyAttendance(),
          getMyLeaves(),
          getMyPayroll(),
          getMyGoals(),
        ]);

        setProfile(results[0].employee);
        setAttendance(results[1].attendance || []);
        setLeaves(results[2].leaves || []);
        setPayroll(results[3].payroll || []);
        setGoals(results[4].goals || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load employee dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <div className="p-6">Loading your dashboard...</div>;
  }

  if (error) {
    return (
      <div className="m-6 p-4 rounded-lg bg-red-50 text-red-700">
        {error}
      </div>
    );
  }

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const completedGoals = goals.filter(
    (goal) => goal.status === "Completed"
  ).length;

  const stats = [
    {
      title: "Attendance Records",
      value: attendance.length,
      icon: CalendarCheck,
    },
    {
      title: "Pending Leaves",
      value: pendingLeaves,
      icon: Clock,
    },
    {
      title: "Payslips",
      value: payroll.length,
      icon: FileText,
    },
    {
      title: "Completed Goals",
      value: `${completedGoals}/${goals.length}`,
      icon: Target,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome, {profile?.firstName}!
        </h1>
        <p className="text-gray-500 mt-1">
          Here's your employee self-service dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border rounded-xl p-5 flex justify-between items-center"
            >
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h2 className="text-2xl font-bold mt-1">{item.value}</h2>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border rounded-xl p-5">
          <h2 className="font-semibold mb-4">My Profile</h2>

          <p className="text-sm text-gray-600">
            Employee ID: {profile?.employeeId}
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Email: {profile?.email}
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Designation: {profile?.designation}
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Department: {profile?.department?.name || "Not assigned"}
          </p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <h2 className="font-semibold mb-4">Recent Leave Requests</h2>

          {leaves.slice(0, 4).map((leave) => (
            <div
              key={leave._id}
              className="flex justify-between border-b py-3 text-sm"
            >
              <span>
                {leave.leaveType} - {leave.totalDays} day(s)
              </span>
              <span>{leave.status}</span>
            </div>
          ))}

          {leaves.length === 0 && (
            <p className="text-sm text-gray-500">No leave requests yet.</p>
          )}
        </div>

        <div className="bg-white border rounded-xl p-5 lg:col-span-2">
          <h2 className="font-semibold mb-4">My Goals</h2>

          {goals.slice(0, 5).map((goal) => (
            <div key={goal._id} className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span>{goal.title}</span>
                <span>{goal.progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-2 bg-blue-600 rounded-full"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
            </div>
          ))}

          {goals.length === 0 && (
            <p className="text-sm text-gray-500">No goals assigned yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ESSDashboard;
