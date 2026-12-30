import client from './client'

export const getAppointments = () => client.get('/appointments')
export const getAppointment = (id) => client.get(`/appointments/${id}`)
export const markAttendance = (id, attended) => client.put(`/appointments/${id}/attendance`, { attended })
export const savePrescription = (id, payload) => client.put(`/appointments/${id}/prescription`, payload)

export const getAvailability = () => client.get('/slots/mine')
export const updateAvailability = (days) => client.put('/slots/mine', { days })

export const getRooms = () => client.get('/rooms')
export const getRoomRequests = () => client.get('/rooms/requests')
export const requestRoomChange = (payload) => client.post('/rooms/requests', payload)
