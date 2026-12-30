import client from './client'

// The backend rejects a write without a JSON object body, so body-less actions send {}.

export const getDoctors = () => client.get('/users/doctors')
export const registerDoctor = (payload) => client.post('/users/doctors', payload)
export const getPatients = () => client.get('/users/patients')
export const blockUser = (userId) => client.put(`/users/${userId}/block`, {})
export const unblockUser = (userId) => client.put(`/users/${userId}/unblock`, {})

export const getDepartments = () => client.get('/departments')
export const createDepartment = (payload) => client.post('/departments', payload)
export const activateDepartment = (id) => client.put(`/departments/${id}/activate`, {})
export const deactivateDepartment = (id) => client.put(`/departments/${id}/deactivate`, {})

export const getDoctorSlots = (doctorId) => client.get('/slots', { params: { doctor_id: doctorId } })
export const getAppointments = () => client.get('/appointments')
// Also transfers the appointment when doctor_id differs from the current doctor.
export const rescheduleAppointment = (id, payload) => client.put(`/appointments/${id}/reschedule`, payload)

export const getRooms = () => client.get('/rooms')
export const createRoom = (payload) => client.post('/rooms', payload)
export const updateRoom = (id, payload) => client.put(`/rooms/${id}`, payload)
export const getRoomRequests = () => client.get('/rooms/requests')
export const approveRoomRequest = (id, payload) => client.put(`/rooms/requests/${id}/approve`, payload)
export const rejectRoomRequest = (id) => client.put(`/rooms/requests/${id}/reject`, {})
