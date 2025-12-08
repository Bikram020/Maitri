import apiClient from './apiClient';

// Create a new period cycle
export const createCycle = async (cycleData) => {
  const response = await apiClient.post('/period-tracker/cycles', cycleData);
  return response.data;
};

// Get all cycles for the authenticated user
export const getCycles = async (limit = 50) => {
  const response = await apiClient.get('/period-tracker/cycles', {
    params: { limit }
  });
  return response.data;
};

// Get a specific cycle by ID
export const getCycleById = async (cycleId) => {
  const response = await apiClient.get(`/period-tracker/cycles/${cycleId}`);
  return response.data;
};

// Update a cycle
export const updateCycle = async (cycleId, updateData) => {
  const response = await apiClient.put(`/period-tracker/cycles/${cycleId}`, updateData);
  return response.data;
};

// Delete a cycle
export const deleteCycle = async (cycleId) => {
  const response = await apiClient.delete(`/period-tracker/cycles/${cycleId}`);
  return response.data;
};

// Get cycle statistics
export const getCycleStats = async () => {
  const response = await apiClient.get('/period-tracker/stats');
  return response.data;
};

// Get prediction for next period
export const getPrediction = async () => {
  const response = await apiClient.get('/period-tracker/prediction');
  return response.data;
};
