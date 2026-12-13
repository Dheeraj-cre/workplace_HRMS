
import api from "../../services/api";

// Goals
export const getGoals = async (params = {}) => {
  const response = await api.get("/performance/goals", { params });
  return response.data;
};

export const createGoal = async (data) => {
  const response = await api.post("/performance/goals", data);
  return response.data;
};

export const updateGoal = async (id, data) => {
  const response = await api.patch(`/performance/goals/${id}`, data);
  return response.data;
};

// Reviews
export const getReviews = async (params = {}) => {
  const response = await api.get("/performance/reviews", { params });
  return response.data;
};

export const createReview = async (data) => {
  const response = await api.post("/performance/reviews", data);
  return response.data;
};

export const submitReview = async (id) => {
  const response = await api.patch(`/performance/reviews/${id}/submit`);
  return response.data;
};

// Employees
export const getEmployees = async () => {
  const response = await api.get("/employees", {
    params: { limit: 100, status: "Active" },
  });
  return response.data;
};
