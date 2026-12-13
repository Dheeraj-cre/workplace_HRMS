import api from '../../services/api'

export const applyForLeave = (data) => api.post('/leaves', data)

export const getLeaves = (params = {}) => api.get('/leaves', { params })

export const reviewLeave = (id, status, reviewRemarks = '') =>
  api.patch(`/leaves/${id}/review`, {
    status,
    reviewRemarks,
  })
