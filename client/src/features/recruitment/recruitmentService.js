import api from '../../services/api'

export const getJobs = (params = {}) =>
  api.get('/recruitment/jobs', { params })

export const createJob = (data) => api.post('/recruitment/jobs', data)

export const updateJob = (id, data) =>
  api.put(`/recruitment/jobs/${id}`, data)

export const getApplications = (params = {}) =>
  api.get('/recruitment/applications', { params })

export const createApplication = (data) =>
  api.post('/recruitment/applications', data)

export const downloadCandidateResume = (id) =>
  api.get(`/recruitment/applications/${id}/resume`, {
    responseType: 'blob',
  })

export const updateApplication = (id, data) =>
  api.patch(`/recruitment/applications/${id}`, data)

export const getRecruitmentDepartments = () => api.get('/departments')
