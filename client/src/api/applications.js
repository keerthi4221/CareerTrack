import api from "./axios";

export const getApplications = async (params = {}) => {
  const response = await api.get("/applications", { params });
  return response.data;
};

export const getApplication = async (id) => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

export const createApplication = async (data) => {
  const response = await api.post("/applications", data);
  return response.data;
};

export const updateApplication = async (id, data) => {
  const response = await api.patch(`/applications/${id}`, data);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};

export const addInterview = async (applicationId, data) => {
  const response = await api.post(
    `/applications/${applicationId}/interviews`,
    data
  );
  return response.data;
};

export const updateInterview = async (applicationId, interviewId, data) => {
  const response = await api.patch(
    `/applications/${applicationId}/interviews/${interviewId}`,
    data
  );
  return response.data;
};

export const deleteInterview = async (applicationId, interviewId) => {
  const response = await api.delete(
    `/applications/${applicationId}/interviews/${interviewId}`
  );
  return response.data;
};

export const addDeadline = async (applicationId, data) => {
  const response = await api.post(
    `/applications/${applicationId}/deadlines`,
    data
  );
  return response.data;
};

export const updateDeadline = async (applicationId, deadlineId, data) => {
  const response = await api.patch(
    `/applications/${applicationId}/deadlines/${deadlineId}`,
    data
  );
  return response.data;
};

export const deleteDeadline = async (applicationId, deadlineId) => {
  const response = await api.delete(
    `/applications/${applicationId}/deadlines/${deadlineId}`
  );
  return response.data;
};

export const getInterviews = async (params = {}) => {
  const response = await api.get("/applications/interviews", { params });
  return response.data;
};

export const getDeadlines = async (params = {}) => {
  const response = await api.get("/applications/deadlines", { params });
  return response.data;
};
