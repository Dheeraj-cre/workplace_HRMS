import api from '../../services/api'

export const getDepartments = () => api.get('/organization/departments')

export const createDepartment = (data) =>
  api.post('/organization/departments', data)

export const updateDepartment = (id, data) =>
  api.put(`/organization/departments/${id}`, data)

export const getBranches = () => api.get('/organization/branches')

export const createBranch = (data) => api.post('/organization/branches', data)

export const getOrganizationEmployees = () =>
  api.get('/organization/employees')

export const updateEmployeeOrganization = (id, data) =>
  api.patch(`/organization/employees/${id}/assignment`, data)
