// Fictional demo data, kept in localStorage so changes survive a page refresh.
import { DAY_SLOTS, addDays, nextDays, today } from '@/utils/datetime'

const DB_KEY = 'hms_mock_db'

const seed = () => {
  const week = nextDays(7)
  const morning = DAY_SLOTS.filter((t) => t < '13:00')
  const availability = {}
  const open = (doctorId, slotsFor) => {
    availability[doctorId] = Object.fromEntries(week.map((date, i) => [date, slotsFor(i)]))
  }
  open(2, () => [...DAY_SLOTS])
  open(3, () => [...morning])
  open(4, (i) => (i % 2 ? [] : [...DAY_SLOTS]))
  open(5, (i) => (i < 5 ? [...morning] : []))

  const user = (id, role, full_name, email, password, extra = {}) =>
    ({ id, role, full_name, email, password, is_active: true, ...extra })

  const appt = (id, patient_id, doctor_id, department_id, date, time, reason, status = 'booked', prescription = null) =>
    ({ id, patient_id, doctor_id, department_id, date, time, reason, status, prescription })

  return {
    seeded_on: today(),
    users: [
      user(1, 'admin', 'Hospital Admin', 'admin@hospital.test', 'Admin@123'),
      user(2, 'doctor', 'Dr. Meera Nair', 'meera@hospital.test', 'Doctor@123', { department_id: 1, qualification: 'DM Cardiology', experience_years: 14 }),
      user(3, 'doctor', 'Dr. Arjun Rao', 'arjun@hospital.test', 'Doctor@123', { department_id: 1, qualification: 'MD Medicine', experience_years: 6 }),
      user(4, 'doctor', 'Dr. Farah Khan', 'farah@hospital.test', 'Doctor@123', { department_id: 2, qualification: 'MS ENT', experience_years: 9 }),
      user(5, 'doctor', 'Dr. Tomas Silva', 'tomas@hospital.test', 'Doctor@123', { department_id: 3, qualification: 'MS Orthopaedics', experience_years: 11 }),
      user(6, 'patient', 'Riya Das', 'riya@mail.test', 'Patient@123', { phone: '555-0101' }),
      user(7, 'patient', 'Kabir Singh', 'kabir@mail.test', 'Patient@123', { phone: '555-0102' }),
      user(8, 'patient', 'Ana Pereira', 'ana@mail.test', 'Patient@123', { phone: '555-0103' }),
    ],
    departments: [
      { id: 1, name: 'Cardiology', description: 'Heart and blood vessel care', is_active: true },
      { id: 2, name: 'ENT', description: 'Ear, nose and throat care', is_active: true },
      { id: 3, name: 'Orthopaedics', description: 'Bones, joints and muscles', is_active: true },
      { id: 4, name: 'Dermatology', description: 'Skin, hair and nails', is_active: false },
    ],
    rooms: [
      { id: 1, number: '101', doctor_ids: [2], department_ids: [1] },
      { id: 2, number: '102', doctor_ids: [3], department_ids: [1] },
      { id: 3, number: '201', doctor_ids: [4], department_ids: [2] },
      { id: 4, number: '202', doctor_ids: [5], department_ids: [3] },
      { id: 5, number: '203', doctor_ids: [], department_ids: [2, 3] },
    ],
    room_requests: [
      { id: 1, doctor_id: 4, reason: 'The audiometer does not fit in Room 201.', status: 'pending' },
    ],
    availability,
    appointments: [
      appt(1, 6, 2, 1, addDays(-21), '10:00', 'Chest tightness after climbing stairs', 'completed', {
        diagnosis: 'Mild hypertension',
        items: [{ id: 1, medicine: 'Amlodipine 5 mg', dosage: 'One tablet', frequency: 'every morning', days: 30 }],
        notes: 'Reduce salt and walk for 30 minutes a day.',
      }),
      appt(2, 6, 4, 2, addDays(-1), '11:30', 'Ringing in the left ear', 'attended', {
        diagnosis: 'Earwax build-up',
        items: [{ id: 2, medicine: 'Olive oil ear drops', dosage: 'Two drops', frequency: 'twice a day', days: 5 }],
        notes: 'Come back if the ringing lasts longer than two weeks.',
      }),
      appt(3, 6, 2, 1, addDays(2), '09:30', 'Blood pressure follow-up'),
      appt(4, 7, 2, 1, today(), '09:00', 'Palpitations at night'),
      appt(5, 8, 2, 1, today(), '10:30', 'Review of ECG results'),
      appt(6, 7, 5, 3, addDays(1), '10:00', 'Knee pain when running'),
      appt(7, 8, 3, 1, addDays(-3), '12:00', 'Shortness of breath', 'no_show'),
    ],
  }
}

export const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db))

export const resetMockData = () => localStorage.removeItem(DB_KEY)

export const load = () => {
  let db = null
  try {
    db = JSON.parse(localStorage.getItem(DB_KEY))
  } catch {
    // Unreadable data is replaced with a fresh seed below.
  }
  // Seeded availability covers one week, so start again before it runs out.
  if (!db || db.seeded_on < addDays(-3)) {
    db = seed()
    save(db)
  }
  return db
}
