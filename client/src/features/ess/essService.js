
import api from "../../services/api";

export const getMyProfile = async () => {
  const response = await api.get("/ess/me");
  return response.data;
};

export const getMyAttendance = async () => {
  const response = await api.get("/ess/attendance");
  return response.data;
};

export const checkIn = async () => {
  const response = await api.post("/ess/attendance/check-in");
  return response.data;
};

export const checkOut = async () => {
  const response = await api.post("/ess/attendance/check-out");
  return response.data;
};

export const getMyLeaves = async () => {
  const response = await api.get("/ess/leaves");
  return response.data;
};

export const applyMyLeave = async (data) => {
  const response = await api.post("/ess/leaves", data);
  return response.data;
};

export const getMyPayroll = async () => {
  const response = await api.get("/ess/payroll");
  return response.data;
};

export const getMyGoals = async () => {
  const response = await api.get("/ess/goals");
  return response.data;
};
