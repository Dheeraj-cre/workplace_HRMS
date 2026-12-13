import api from '../../services/api'

export const downloadPayslip = (payrollId) =>
  api.get(`/payslips/${payrollId}/download`, {
    responseType: 'blob',
  })
