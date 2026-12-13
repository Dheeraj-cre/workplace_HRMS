
import { useEffect, useState } from "react";
import {
  Target,
  Plus,
  RefreshCw,
  CheckCircle,
  Clock,
  Star,
} from "lucide-react";

import {
  getGoals,
  createGoal,
  updateGoal,
  getReviews,
  createReview,
  submitReview,
  getEmployees,
} from "./performanceService";

const initialGoal = {
  employee: "",
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium",
  target: "",
  measurement: "",
};

const initialReview = {
  employee: "",
  period: "Q4-2026",
  quality: 3,
  productivity: 3,
  communication: 3,
  teamwork: 3,
  goals: 3,
  strengths: "",
  improvements: "",
  comments: "",
};

const ratingFields = [
  ["quality", "Work Quality"],
  ["productivity", "Productivity"],
  ["communication", "Communication"],
  ["teamwork", "Teamwork"],
  ["goals", "Goal Achievement"],
];

const getEmployeeName = (employee) => {
  if (!employee) return "Unknown Employee";

  return `${employee.firstName || ""} ${employee.lastName || ""}`.trim();
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong";

function Performance() {
  const [activeTab, setActiveTab] = useState("goals");

  const [goals, setGoals] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [goalForm, setGoalForm] = useState(initialGoal);
  const [reviewForm, setReviewForm] = useState(initialReview);

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Progress slider draft values (not saved until Save is clicked)
  const [progressDrafts, setProgressDrafts] = useState({});

  // Track which goal is currently being saved
  const [savingProgressId, setSavingProgressId] = useState(null);

  // LOAD DATA
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [goalResult, reviewResult, employeeResult] =
        await Promise.all([
          getGoals({ limit: 100 }),
          getReviews(),
          getEmployees(),
        ]);

      setGoals(goalResult.goals || []);
      setReviews(reviewResult.reviews || []);

      setEmployees(
        employeeResult.employees ||
          employeeResult.data?.employees ||
          []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // FORM HANDLERS
  const handleGoalChange = (e) => {
    setGoalForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleReviewChange = (e) => {
    setReviewForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // CREATE GOAL
  const handleCreateGoal = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      await createGoal(goalForm);

      setGoalForm(initialGoal);
      setShowGoalForm(false);

      await loadData();

      alert("Employee goal created successfully!");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // UPDATE GOAL PROGRESS
  const handleProgressChange = (goalId, progress) => {
    setProgressDrafts((prev) => ({
      ...prev,
      [goalId]: Number(progress),
    }));
  };

  // SAVE GOAL PROGRESS ONLY WHEN SAVE BUTTON IS CLICKED
  const handleSaveProgress = async (goal) => {
    const value = progressDrafts[goal._id];

    if (value === undefined || value === goal.progress) {
      return;
    }

    try {
      setSavingProgressId(goal._id);
      setError("");

      await updateGoal(goal._id, {
        progress: value,
        status:
          value === 100
            ? "Completed"
            : value === 0
              ? "Not Started"
              : "In Progress",
      });

      // Update local goal data without reloading the entire page
      setGoals((prev) =>
        prev.map((item) =>
          item._id === goal._id
            ? {
                ...item,
                progress: value,
                status:
                  value === 100
                    ? "Completed"
                    : value === 0
                      ? "Not Started"
                      : "In Progress",
              }
            : item
        )
      );

      // Remove saved draft
      setProgressDrafts((prev) => {
        const updated = { ...prev };
        delete updated[goal._id];
        return updated;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingProgressId(null);
    }
  };

  // CREATE PERFORMANCE REVIEW
  const handleCreateReview = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const {
        employee,
        period,
        strengths,
        improvements,
        comments,
        ...ratingValues
      } = reviewForm;

      const ratings = Object.fromEntries(
        Object.entries(ratingValues).map(([key, value]) => [
          key,
          Number(value),
        ])
      );

      await createReview({
        employee,
        period,
        ratings,
        strengths,
        improvements,
        comments,
      });

      setReviewForm(initialReview);
      setShowReviewForm(false);

      await loadData();

      alert("Performance review created successfully!");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // SUBMIT REVIEW
  const handleSubmitReview = async (id) => {
    if (!window.confirm("Are you sure you want to submit this review?")) {
      return;
    }

    try {
      setError("");

      await submitReview(id);
      await loadData();

      alert("Review submitted successfully!");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // STATISTICS
  const completedGoals = goals.filter(
    (goal) => goal.status === "Completed"
  ).length;

  const inProgressGoals = goals.filter(
    (goal) => goal.status === "In Progress"
  ).length;

  const averageProgress = goals.length
    ? Math.round(
        goals.reduce((sum, goal) => sum + (goal.progress || 0), 0) /
          goals.length
      )
    : 0;

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (sum, review) => sum + (review.overallRating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500";

  const buttonClass =
    "px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60";

  if (loading) {
    return (
      <div className="p-6 text-gray-600">
        Loading performance data...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Performance Management
          </h1>
          <p className="text-gray-500 mt-1">
            Manage employee goals, progress and performance reviews.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={savingProgressId !== null}
          className="flex items-center gap-2 border rounded-lg px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Goals"
          value={goals.length}
          icon={<Target />}
        />

        <StatCard
          title="Completed Goals"
          value={completedGoals}
          icon={<CheckCircle />}
        />

        <StatCard
          title="In Progress"
          value={inProgressGoals}
          icon={<Clock />}
        />

        <StatCard
          title="Average Review Rating"
          value={`${averageRating}/5`}
          icon={<Star />}
        />
      </div>

      {/* OVERALL PROGRESS */}
      <div className="bg-white rounded-xl border p-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold text-gray-800">
            Overall Goal Progress
          </h2>

          <span className="font-bold text-blue-600">
            {averageProgress}%
          </span>
        </div>

        <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all"
            style={{ width: `${averageProgress}%` }}
          />
        </div>
      </div>

      {/* TABS */}
      <div className="bg-white border rounded-xl">
        <div className="flex flex-wrap justify-between items-center gap-3 p-4 border-b">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("goals")}
              className={`px-4 py-2 rounded-lg ${
                activeTab === "goals"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              Employee Goals
            </button>

            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-4 py-2 rounded-lg ${
                activeTab === "reviews"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              Performance Reviews
            </button>
          </div>

          {activeTab === "goals" ? (
            <button
              onClick={() => setShowGoalForm(!showGoalForm)}
              className={buttonClass}
            >
              <Plus size={16} className="inline mr-1" />
              Create Goal
            </button>
          ) : (
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className={buttonClass}
            >
              <Plus size={16} className="inline mr-1" />
              Create Review
            </button>
          )}
        </div>

        {/* GOAL FORM */}
        {activeTab === "goals" && showGoalForm && (
          <form
            onSubmit={handleCreateGoal}
            className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 border-b"
          >
            <h3 className="md:col-span-2 font-semibold text-lg">
              Assign New Employee Goal
            </h3>

            <select
              required
              className={inputClass}
              value={goalForm.employee}
              onChange={(e) =>
                setGoalForm({
                  ...goalForm,
                  employee: e.target.value,
                })
              }
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {getEmployeeName(employee)}
                </option>
              ))}
            </select>

            <input
              name="title"
              required
              placeholder="Goal title"
              className={inputClass}
              value={goalForm.title}
              onChange={handleGoalChange}
            />

            <input
              type="date"
              name="dueDate"
              required
              className={inputClass}
              value={goalForm.dueDate}
              onChange={handleGoalChange}
            />

            <select
              name="priority"
              className={inputClass}
              value={goalForm.priority}
              onChange={handleGoalChange}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              name="target"
              placeholder="Target (e.g. Complete 3 modules)"
              className={inputClass}
              value={goalForm.target}
              onChange={handleGoalChange}
            />

            <input
              name="measurement"
              placeholder="Measurement method"
              className={inputClass}
              value={goalForm.measurement}
              onChange={handleGoalChange}
            />

            <textarea
              name="description"
              placeholder="Goal description"
              className={`${inputClass} md:col-span-2`}
              value={goalForm.description}
              onChange={handleGoalChange}
            />

            <div className="md:col-span-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowGoalForm(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>

              <button disabled={saving} className={buttonClass}>
                {saving ? "Saving..." : "Create Goal"}
              </button>
            </div>
          </form>
        )}

        {/* GOALS TABLE */}
        {activeTab === "goals" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Employee</th>
                  <th className="p-4">Goal</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {goals.map((goal) => {
                  const draftProgress =
                    progressDrafts[goal._id] ?? goal.progress;

                  const hasChanges =
                    progressDrafts[goal._id] !== undefined &&
                    progressDrafts[goal._id] !== goal.progress;

                  return (
                    <tr key={goal._id} className="border-t">
                      <td className="p-4 font-medium">
                        {getEmployeeName(goal.employee)}
                      </td>

                      <td className="p-4">
                        <p className="font-medium">{goal.title}</p>
                        <p className="text-gray-500 text-xs">
                          {goal.description}
                        </p>
                      </td>

                      <td className="p-4">{goal.priority}</td>

                      <td className="p-4">
                        {new Date(goal.dueDate).toLocaleDateString("en-IN")}
                      </td>

                      {/* UPDATED PROGRESS SLIDER */}
                      <td className="p-4 min-w-40">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={draftProgress}
                          disabled={
                            goal.status === "Completed" ||
                            savingProgressId === goal._id
                          }
                          onChange={(e) =>
                            handleProgressChange(
                              goal._id,
                              e.target.value
                            )
                          }
                          className="w-full"
                        />

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-gray-500">
                            {draftProgress}%
                          </span>

                          {hasChanges && (
                            <button
                              type="button"
                              disabled={savingProgressId === goal._id}
                              onClick={() => handleSaveProgress(goal)}
                              className="text-blue-600 text-xs font-semibold disabled:opacity-50"
                            >
                              {savingProgressId === goal._id
                                ? "Saving..."
                                : "Save"}
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            goal.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : goal.status === "In Progress"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {goal.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {goals.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-gray-500"
                    >
                      No goals found. Create your first employee goal.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* REVIEW FORM */}
        {activeTab === "reviews" && showReviewForm && (
          <form
            onSubmit={handleCreateReview}
            className="p-5 space-y-4 border-b"
          >
            <h3 className="font-semibold text-lg">
              Create Performance Review
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                required
                className={inputClass}
                value={reviewForm.employee}
                onChange={(e) =>
                  setReviewForm({
                    ...reviewForm,
                    employee: e.target.value,
                  })
                }
              >
                <option value="">Select Employee</option>

                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {getEmployeeName(employee)}
                  </option>
                ))}
              </select>

              <select
                className={inputClass}
                value={reviewForm.period}
                onChange={(e) =>
                  setReviewForm({
                    ...reviewForm,
                    period: e.target.value,
                  })
                }
              >
                <option value="Q1-2026">Q1-2026</option>
                <option value="Q2-2026">Q2-2026</option>
                <option value="Q3-2026">Q3-2026</option>
                <option value="Q4-2026">Q4-2026</option>
                <option value="FY-2026">FY-2026</option>
                <option value="FY-2027">FY-2027</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ratingFields.map(([field, label]) => (
                <div key={field}>
                  <label className="block text-sm font-medium mb-2">
                    {label}
                  </label>

                  <select
                    className={inputClass}
                    value={reviewForm[field]}
                    onChange={handleReviewChange}
                    name={field}
                  >
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <option key={rating} value={rating}>
                        {rating} - {
                          rating === 1
                            ? "Poor"
                            : rating === 2
                              ? "Needs Improvement"
                              : rating === 3
                                ? "Meets Expectations"
                                : rating === 4
                                  ? "Very Good"
                                  : "Excellent"
                        }
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <textarea
              name="strengths"
              placeholder="Employee strengths"
              className={inputClass}
              value={reviewForm.strengths}
              onChange={handleReviewChange}
            />

            <textarea
              name="improvements"
              placeholder="Areas for improvement"
              className={inputClass}
              value={reviewForm.improvements}
              onChange={handleReviewChange}
            />

            <textarea
              name="comments"
              placeholder="Additional comments"
              className={inputClass}
              value={reviewForm.comments}
              onChange={handleReviewChange}
            />

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>

              <button disabled={saving} className={buttonClass}>
                {saving ? "Saving..." : "Create Review"}
              </button>
            </div>
          </form>
        )}

        {/* REVIEWS TABLE */}
        {activeTab === "reviews" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Employee</th>
                  <th className="p-4">Period</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Reviewer</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {reviews.map((review) => (
                  <tr key={review._id} className="border-t">
                    <td className="p-4 font-medium">
                      {getEmployeeName(review.employee)}
                    </td>

                    <td className="p-4">{review.period}</td>

                    <td className="p-4 font-semibold">
                      {review.overallRating}/5
                    </td>

                    <td className="p-4">
                      {review.reviewer?.name || "HR"}
                    </td>

                    <td className="p-4">{review.status}</td>

                    <td className="p-4">
                      {review.status === "Draft" && (
                        <button
                          onClick={() =>
                            handleSubmitReview(review._id)
                          }
                          className="text-blue-600 hover:underline"
                        >
                          Submit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {reviews.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-gray-500"
                    >
                      No performance reviews found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white border rounded-xl p-5 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>

        <h3 className="text-2xl font-bold text-gray-800 mt-1">
          {value}
        </h3>
      </div>

      <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
        {icon}
      </div>
    </div>
  );
}

export default Performance;
