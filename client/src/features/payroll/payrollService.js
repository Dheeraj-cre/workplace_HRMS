import api from '../../services/api'

export const saveSalaryStructure = (data) =>
  api.post('/payroll/salary-structure', data)

export const generatePayroll = (data) => api.post('/payroll/generate', data)

export const getPayroll = (params = {}) => api.get('/payroll', { params })

export const updatePayrollStatus = (id, status) =>
  api.patch(`/payroll/${id}/status`, { status })
