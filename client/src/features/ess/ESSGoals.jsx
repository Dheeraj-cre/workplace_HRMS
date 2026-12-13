
import { useEffect, useState } from "react";
import { getMyGoals } from "./essService";

function ESSGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyGoals()
      .then((result) => setGoals(result.goals || []))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load goals")
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading goals...</div>;

  return (
    <div className="p-6 space-y-5">
      <h1 className="text-2xl font-bold">My Performance Goals</h1>

      {error && <p className="p-3 bg-red-50 text-red-700 rounded-lg">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {goals.map((goal) => (
          <div key={goal._id} className="bg-white border rounded-xl p-5">
            <div className="flex justify-between gap-3">
              <h2 className="font-semibold">{goal.title}</h2>
              <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700">
                {goal.priority}
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              {goal.description || "No description"}
            </p>

            <div className="flex justify-between text-sm mt-5 mb-2">
              <span>Progress</span>
              <span className="font-semibold">{goal.progress}%</span>
            </div>

            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-2 bg-blue-600 rounded-full"
                style={{ width: `${goal.progress}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-gray-500 mt-4">
              <span>{goal.status}</span>
              <span>
                Due: {new Date(goal.dueDate).toLocaleDateString("en-IN")}
              </span>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              Assigned by: {goal.assignedBy?.name || "HR"}
            </p>
          </div>
        ))}

        {goals.length === 0 && (
          <div className="bg-white border rounded-xl p-8 text-gray-500">
            No performance goals have been assigned to you.
          </div>
        )}
      </div>
    </div>
  );
}

export default ESSGoals;
