import { Users, UserCheck, UserX, CalendarDays } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

import MainLayout from '../components/layout/MainLayout'
import StatCard from '../components/common/StatCard'

const attendanceData = [
  { day: 'Mon', present: 85, absent: 10 },
  { day: 'Tue', present: 90, absent: 5 },
  { day: 'Wed', present: 82, absent: 13 },
  { day: 'Thu', present: 92, absent: 3 },
  { day: 'Fri', present: 88, absent: 7 },
  { day: 'Sat', present: 75, absent: 20 },
]

const departmentData = [
  { name: 'IT', value: 35 },
  { name: 'HR', value: 15 },
  { name: 'Sales', value: 25 },
  { name: 'Finance', value: 15 },
  { name: 'Marketing', value: 10 },
]

const chartColors = [
  '#2563eb',
  '#16a34a',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
]

const employees = [
  {
    name: 'Rahul Sharma',
    id: 'EMP001',
    department: 'IT',
    role: 'Frontend Developer',
    status: 'Active',
  },
  {
    name: 'Priya Singh',
    id: 'EMP002',
    department: 'HR',
    role: 'HR Executive',
    status: 'Active',
  },
  {
    name: 'Amit Kumar',
    id: 'EMP003',
    department: 'Sales',
    role: 'Sales Manager',
    status: 'Active',
  },
  {
    name: 'Aryan Mishra',
    id: 'EMP004',
    department: 'Finance',
    role: 'Accountant',
    status: 'Active',
  },
]

const Dashboard = () => {
  return (
    <MainLayout>
      <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6 sm:space-y-8">

        {/* Page Heading */}
        <div>
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl lg:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500 sm:mt-2 sm:text-base">
            Welcome back! Here is your organization overview.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            title="Total Employees"
            value="100"
            description="Demo employee count"
            icon={Users}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Present Today"
            value="85"
            description="Demo attendance"
            icon={UserCheck}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            title="Absent Today"
            value="10"
            description="Demo attendance"
            icon={UserX}
            color="bg-red-100 text-red-600"
          />

          <StatCard
            title="On Leave"
            value="5"
            description="Demo leave records"
            icon={CalendarDays}
            color="bg-purple-100 text-purple-600"
          />
        </div>

        {/* Charts */}
        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">

          {/* Attendance Chart */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
                Weekly Attendance
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Employee attendance overview
              </p>
            </div>

            <div className="h-64 min-w-0 sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={attendanceData}
                  margin={{ top: 10, right: 5, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={30}
                  />

                  <Tooltip isAnimationActive={false} />

                  <Legend
                    wrapperStyle={{ fontSize: '12px' }}
                  />

                  <Bar
                    dataKey="present"
                    fill="#2563eb"
                    name="Present"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={35}
                    isAnimationActive={false}
                  />

                  <Bar
                    dataKey="absent"
                    fill="#ef4444"
                    name="Absent"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={35}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Chart */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
                Department Distribution
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Employees by department
              </p>
            </div>

            <div className="h-64 min-w-0 sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius="65%"
                    innerRadius="35%"
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {departmentData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => `${value}%`}
                    isAnimationActive={false}
                  />

                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Employees */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-4 sm:p-6">
            <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
              Recent Employees
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Recently added employees
            </p>
          </div>

          {/* Mobile-friendly table */}
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
                    Employee ID
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
                    Employee Name
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
                    Department
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
                    Designation
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 sm:px-6">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600 sm:px-6">
                      {employee.id}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-slate-800 sm:px-6">
                      {employee.name}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600 sm:px-6">
                      {employee.department}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600 sm:px-6">
                      {employee.role}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        {employee.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-4 py-3 sm:px-6">
            <p className="text-xs text-slate-500">
              Showing {employees.length} demo employees
            </p>
          </div>
        </div>

      </div>
    </MainLayout>
  )
}

export default Dashboard