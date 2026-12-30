// Stands in for the backend during development. It applies the rules the real API is
// expected to enforce, so the UI's error paths can be exercised too.
import { AxiosError } from 'axios'
import { DAY_SLOTS, byDateTime, nextDays, nowTime, today } from '@/utils/datetime'
import { load, save } from './db'

const SESSION_KEY = 'hms_mock_session'
const NEW_DOCTOR_PASSWORD = 'Doctor@123'

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message)
}

const nextId = (rows) => Math.max(0, ...rows.map((r) => r.id)) + 1
const find = (rows, id, label) =>
  rows.find((r) => r.id === Number(id)) || fail(404, `${label} not found.`)
const text = (value, label) => String(value ?? '').trim() || fail(400, `${label} is required.`)
const publicUser = ({ id, full_name, email, role, is_active }) => ({ id, full_name, email, role, is_active })

/* ---------- Lookups ---------- */

const departmentOf = (db, id) => {
  const d = db.departments.find((x) => x.id === id)
  return d ? { id: d.id, name: d.name } : null
}
const roomsOf = (db, doctorId) =>
  db.rooms.filter((r) => r.doctor_ids.includes(doctorId)).map(({ id, number }) => ({ id, number }))

const doctorView = (db, d) => ({
  ...publicUser(d),
  qualification: d.qualification,
  experience_years: d.experience_years,
  department: departmentOf(db, d.department_id),
  rooms: roomsOf(db, d.id),
})

const appointmentView = (db, a) => {
  const doctor = db.users.find((u) => u.id === a.doctor_id)
  const patient = db.users.find((u) => u.id === a.patient_id)
  return {
    id: a.id,
    date: a.date,
    time: a.time,
    reason: a.reason,
    status: a.status,
    prescription: a.prescription,
    doctor: { id: doctor.id, full_name: doctor.full_name, qualification: doctor.qualification },
    patient: { id: patient.id, full_name: patient.full_name, phone: patient.phone },
    department: departmentOf(db, a.department_id),
    room: roomsOf(db, a.doctor_id)[0] || null,
  }
}
const appointmentList = (db, test) =>
  db.appointments.filter(test).sort(byDateTime).map((a) => appointmentView(db, a))

const roomView = (db, r) => ({
  id: r.id,
  number: r.number,
  doctors: r.doctor_ids.map((id) => publicUser(db.users.find((u) => u.id === id))),
  departments: r.department_ids.map((id) => departmentOf(db, id)),
})
const requestView = (db, r) => ({
  id: r.id,
  reason: r.reason,
  status: r.status,
  doctor: publicUser(db.users.find((u) => u.id === r.doctor_id)),
  rooms: roomsOf(db, r.doctor_id),
})

/* ---------- Scheduling rules ---------- */

const isPast = (date, time) => date < today() || (date === today() && time <= nowTime())
const isTaken = (db, doctorId, date, time) =>
  db.appointments.some((a) => a.doctor_id === doctorId && a.date === date && a.time === time)

const openSlots = (db, doctorId) =>
  nextDays(7).map((date) => ({
    date,
    slots: (db.availability[doctorId]?.[date] || []).filter(
      (time) => !isPast(date, time) && !isTaken(db, doctorId, date, time)
    ),
  }))

const assertSlotFree = (db, { doctorId, patientId, date, time, ignoreId }) => {
  const open = openSlots(db, doctorId).some((d) => d.date === date && d.slots.includes(time))
  if (!open) fail(409, 'That time is no longer available. Please choose another.')
  const clash = db.appointments.some(
    (a) => a.id !== ignoreId && a.patient_id === patientId && a.date === date && a.time === time
  )
  if (clash) fail(409, 'The patient already has an appointment at that time.')
}

const bookableDoctor = (db, id) => {
  const doctor = db.users.find((u) => u.id === Number(id) && u.role === 'doctor' && u.is_active)
  return doctor || fail(404, 'This doctor is not available.')
}
const isActiveDepartment = (db, id) => !!db.departments.find((d) => d.id === id)?.is_active

const canSee = (a, user) =>
  user.role === 'admin' || user.id === (user.role === 'doctor' ? a.doctor_id : a.patient_id)
const ownAppointment = (db, id, user) => {
  const a = find(db.appointments, id, 'Appointment')
  return canSee(a, user) ? a : fail(404, 'Appointment not found.')
}
const pendingRequest = (db, id) => {
  const request = find(db.room_requests, id, 'Request')
  return request.status === 'pending' ? request : fail(409, 'This request has already been answered.')
}

const createUser = (db, body, extra) => {
  const email = text(body.email, 'Email').toLowerCase()
  if (db.users.some((u) => u.email === email)) fail(409, 'An account with this email already exists.')
  const user = { id: nextId(db.users), full_name: text(body.full_name, 'Full name'), email, is_active: true, ...extra }
  db.users.push(user)
  return user
}

const setUserActive = (active) => ({ db, params }) => {
  const user = find(db.users, params.id, 'User')
  if (user.role === 'admin') fail(403, 'Admin accounts cannot be blocked.')
  user.is_active = active
}
const setActive = (active) => ({ db, params }) => {
  find(db.departments, params.id, 'Department').is_active = active
}
const unique = (rows, key, value, label) => {
  const result = text(value, label)
  if (rows.some((r) => r[key].toLowerCase() === result.toLowerCase())) fail(409, `${label} "${result}" already exists.`)
  return result
}

/* ---------- Routes: [method, path, allowed roles (null = no sign-in needed), handler] ---------- */

const ADMIN = ['admin']
const DOCTOR = ['doctor']
const PATIENT = ['patient']
const STAFF = ['admin', 'doctor']
const ANY = ['admin', 'doctor', 'patient']

const routes = [
  /* Auth: same paths, payloads and messages as backend/application/routes/auth.py */
  ['post', '/login', null, ({ db, body }) => {
    const email = String(body.email || '').trim().toLowerCase()
    const user = db.users.find((u) => u.email === email && u.password === body.password)
    if (!user) fail(401, 'Invalid email or password')
    if (!user.is_active) fail(403, 'Account is blocked')
    localStorage.setItem(SESSION_KEY, String(user.id))
    return { user: publicUser(user) }
  }],
  ['post', '/register', null, ({ db, body }) => ({
    user: publicUser(createUser(db, body, { role: 'patient', phone: null, password: text(body.password, 'Password') })),
  })],
  ['post', '/logout', null, () => {
    localStorage.removeItem(SESSION_KEY)
    return { message: 'Logged out' }
  }],
  ['get', '/user_info', ANY, ({ user }) => ({ user: publicUser(user) })],

  /* Users */
  ['get', '/users/doctors', ['admin', 'patient'], ({ db, user, query }) => {
    const doctors = db.users.filter((u) => u.role === 'doctor')
    if (user.role === 'admin') return doctors.map((d) => doctorView(db, d))
    const id = Number(query.department_id)
    if (!isActiveDepartment(db, id)) return []
    return doctors.filter((d) => d.is_active && d.department_id === id).map((d) => doctorView(db, d))
  }],
  ['post', '/users/doctors', ADMIN, ({ db, body }) => {
    const departmentId = Number(body.department_id)
    if (!isActiveDepartment(db, departmentId)) fail(400, 'Choose an active department.')
    const doctor = createUser(db, body, {
      role: 'doctor',
      password: NEW_DOCTOR_PASSWORD,
      department_id: departmentId,
      qualification: body.qualification || null,
      experience_years: Number(body.experience_years) || 0,
    })
    // The real API emails the credentials and never returns them.
    return { ...doctorView(db, doctor), mock_password: NEW_DOCTOR_PASSWORD }
  }],
  ['get', '/users/patients', ADMIN, ({ db }) =>
    db.users.filter((u) => u.role === 'patient').map((p) => {
      const visits = db.appointments.filter((a) => a.patient_id === p.id)
      const departmentIds = [...new Set(visits.map((a) => a.department_id))]
      return {
        ...publicUser(p),
        phone: p.phone,
        appointment_count: visits.length,
        departments: departmentIds.map((id) => departmentOf(db, id)),
      }
    })],
  ['put', '/users/:id/block', ADMIN, setUserActive(false)],
  ['put', '/users/:id/unblock', ADMIN, setUserActive(true)],

  /* Departments */
  ['get', '/departments', ANY, ({ db, user }) =>
    db.departments
      .filter((d) => user.role === 'admin' || d.is_active)
      .map((d) => ({
        ...d,
        doctor_count: db.users.filter((u) => u.role === 'doctor' && u.department_id === d.id).length,
      }))],
  ['post', '/departments', ADMIN, ({ db, body }) => {
    const name = unique(db.departments, 'name', body.name, 'Department')
    db.departments.push({ id: nextId(db.departments), name, description: body.description || null, is_active: true })
  }],
  ['put', '/departments/:id/activate', ADMIN, setActive(true)],
  ['put', '/departments/:id/deactivate', ADMIN, setActive(false)],

  /* Rooms */
  ['get', '/rooms', STAFF, ({ db, user }) =>
    user.role === 'admin' ? db.rooms.map((r) => roomView(db, r)) : roomsOf(db, user.id)],
  ['post', '/rooms', ADMIN, ({ db, body }) => {
    const number = unique(db.rooms, 'number', body.number, 'Room')
    db.rooms.push({ id: nextId(db.rooms), number, doctor_ids: body.doctor_ids, department_ids: body.department_ids })
  }],
  ['put', '/rooms/:id', ADMIN, ({ db, params, body }) => {
    const { doctor_ids, department_ids } = body
    Object.assign(find(db.rooms, params.id, 'Room'), { doctor_ids, department_ids })
  }],
  ['get', '/rooms/requests', STAFF, ({ db, user }) =>
    db.room_requests
      .filter((r) => user.role === 'admin' || r.doctor_id === user.id)
      .map((r) => requestView(db, r))
      .reverse()],
  ['post', '/rooms/requests', DOCTOR, ({ db, user, body }) => {
    if (db.room_requests.some((r) => r.doctor_id === user.id && r.status === 'pending'))
      fail(409, 'You already have a request waiting for an answer.')
    db.room_requests.push({
      id: nextId(db.room_requests), doctor_id: user.id, reason: text(body.reason, 'Reason'), status: 'pending',
    })
  }],
  ['put', '/rooms/requests/:id/approve', ADMIN, ({ db, params, body }) => {
    const request = pendingRequest(db, params.id)
    const target = find(db.rooms, body.room_id, 'Room')
    for (const room of db.rooms) room.doctor_ids = room.doctor_ids.filter((id) => id !== request.doctor_id)
    target.doctor_ids.push(request.doctor_id)
    request.status = 'approved'
  }],
  ['put', '/rooms/requests/:id/reject', ADMIN, ({ db, params }) => {
    pendingRequest(db, params.id).status = 'rejected'
  }],

  /* Slots */
  ['get', '/slots', ['admin', 'patient'], ({ db, query }) => openSlots(db, bookableDoctor(db, query.doctor_id).id)],
  ['get', '/slots/mine', DOCTOR, ({ db, user }) =>
    nextDays(7).map((date) => ({
      date,
      slots: db.availability[user.id]?.[date] || [],
      booked: DAY_SLOTS.filter((time) => isTaken(db, user.id, date, time)),
    }))],
  ['put', '/slots/mine', DOCTOR, ({ db, user, body }) => {
    // Every slot in the backend's schema belongs to a room.
    if (!roomsOf(db, user.id).length) fail(409, 'You need a room before you can open times. Request one under Rooms.')
    const allowed = nextDays(7)
    const current = (db.availability[user.id] ||= {})
    for (const { date, slots } of body.days) {
      if (!allowed.includes(date)) fail(400, 'Availability can only be set for the next 7 days.')
      // Booked times stay open whatever the client sent.
      current[date] = DAY_SLOTS.filter((t) => slots.includes(t) || isTaken(db, user.id, date, t))
    }
  }],

  /* Appointments */
  ['get', '/appointments', ANY, ({ db, user }) => appointmentList(db, (a) => canSee(a, user))],
  ['get', '/appointments/:id', ANY, ({ db, user, params }) => {
    const a = ownAppointment(db, params.id, user)
    const view = appointmentView(db, a)
    if (user.role !== 'doctor') return view
    const earlier = appointmentList(db, (x) => x.patient_id === a.patient_id && x.id !== a.id && x.prescription)
    return { ...view, patient_history: earlier.reverse() }
  }],
  ['post', '/appointments', PATIENT, ({ db, user, body }) => {
    const doctor = bookableDoctor(db, body.doctor_id)
    if (!isActiveDepartment(db, doctor.department_id)) fail(409, 'This department is not taking bookings.')
    assertSlotFree(db, { doctorId: doctor.id, patientId: user.id, date: body.date, time: body.time })
    const appointment = {
      id: nextId(db.appointments),
      patient_id: user.id,
      doctor_id: doctor.id,
      department_id: doctor.department_id,
      date: body.date,
      time: body.time,
      reason: text(body.reason, 'Reason'),
      status: 'booked',
      prescription: null,
    }
    db.appointments.push(appointment)
    return appointmentView(db, appointment)
  }],
  ['put', '/appointments/:id/reschedule', ADMIN, ({ db, params, body }) => {
    const a = find(db.appointments, params.id, 'Appointment')
    if (a.status !== 'booked') fail(409, 'Only booked appointments can be moved.')
    const doctor = bookableDoctor(db, body.doctor_id)
    if (doctor.department_id !== a.department_id) fail(400, 'Choose a doctor from the same department.')
    assertSlotFree(db, { doctorId: doctor.id, patientId: a.patient_id, date: body.date, time: body.time, ignoreId: a.id })
    Object.assign(a, { doctor_id: doctor.id, date: body.date, time: body.time })
  }],
  ['put', '/appointments/:id/attendance', DOCTOR, ({ db, user, params, body }) => {
    const a = ownAppointment(db, params.id, user)
    if (a.date > today()) fail(409, 'Attendance can be marked from the day of the appointment.')
    if (a.prescription) fail(409, 'Attendance cannot change after a prescription is saved.')
    a.status = body.attended ? 'attended' : 'no_show'
  }],
  ['put', '/appointments/:id/prescription', DOCTOR, ({ db, user, params, body }) => {
    const a = ownAppointment(db, params.id, user)
    if (a.status !== 'attended') fail(409, 'Mark the patient as attended before saving a prescription.')
    a.prescription = {
      diagnosis: text(body.diagnosis, 'Diagnosis'),
      notes: body.notes || null,
      items: (body.items || []).map((item, i) => ({ id: i + 1, ...item })),
    }
  }],
  ['put', '/appointments/:id/confirm', PATIENT, ({ db, user, params }) => {
    const a = ownAppointment(db, params.id, user)
    if (a.status !== 'attended' || !a.prescription) fail(409, 'You can confirm once the doctor has saved your prescription.')
    a.status = 'completed'
  }],
].map(([method, path, roles, handler]) => ({
  method,
  roles,
  handler,
  pattern: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>\\d+)')}$`),
}))

// Same outcomes as require_roles in backend/application/routes/helpers.py
const authenticate = (db, roles) => {
  if (!roles) return null
  const user = db.users.find((u) => u.id === Number(localStorage.getItem(SESSION_KEY)))
  if (!user) fail(401, 'Login required')
  if (!user.is_active || !roles.includes(user.role)) fail(403, 'Forbidden')
  return user
}

export const mockAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, 200))

  const respond = (status, data) => ({ status, statusText: '', headers: {}, config, request: null, data })

  try {
    const match = routes
      .filter((r) => r.method === config.method)
      .map((r) => ({ ...r, found: r.pattern.exec(config.url) }))
      .find((r) => r.found)
    if (!match) fail(404, `No mock for ${config.method} ${config.url}`)

    const db = load()
    const data = match.handler({
      db,
      user: authenticate(db, match.roles),
      params: match.found.groups || {},
      query: config.params || {},
      body: config.data ? JSON.parse(config.data) : {},
    })
    if (config.method !== 'get') save(db)
    return respond(200, data ?? {})
  } catch (err) {
    if (!(err instanceof HttpError)) throw err
    throw new AxiosError(
      err.message, AxiosError.ERR_BAD_REQUEST, config, null, respond(err.status, { error: err.message })
    )
  }
}
