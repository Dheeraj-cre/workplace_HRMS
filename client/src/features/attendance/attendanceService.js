import api from '../../services/api'

export const checkInEmployee = (employeeId) =>
  api.post('/attendance/check-in', { employeeId })

export const checkOutEmployee = (employeeId) =>
  api.post('/attendance/check-out', { employeeId })

export const getAttendance = (params = {}) =>
  api.get('/attendance', { params })
