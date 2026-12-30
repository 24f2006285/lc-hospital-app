import client from './client'

export const getDepartments = () => client.get('/departments')
export const getDoctors = (departmentId) =>
  client.get('/users/doctors', { params: { department_id: departmentId } })
export const getDoctorSlots = (doctorId) => client.get('/slots', { params: { doctor_id: doctorId } })

export const getAppointments = () => client.get('/appointments')
export const getAppointment = (id) => client.get(`/appointments/${id}`)
export const bookAppointment = (payload) => client.post('/appointments', payload)
export const confirmCompletion = (id) => client.put(`/appointments/${id}/confirm`, {})
