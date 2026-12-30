import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/store/auth'

import AuthLayout from '@/layouts/AuthLayout.vue'
import PortalLayout from '@/layouts/PortalLayout.vue'

const homeFor = (role) => (['admin', 'doctor', 'patient'].includes(role) ? `/${role}` : '/')

const routes = [
  {
    path: '/',
    component: AuthLayout,
    meta: { guestOnly: true },
    children: [
      { path: '', name: 'landing', component: () => import('@/views/auth/LandingView.vue') },
      { path: 'login', name: 'login', meta: { title: 'Sign in' }, component: () => import('@/views/auth/LoginView.vue') },
      { path: 'register', name: 'register', meta: { title: 'Create account' }, component: () => import('@/views/auth/RegisterView.vue') },
    ],
  },
  {
    path: '/admin',
    component: PortalLayout,
    meta: { role: 'admin' },
    children: [
      { path: '', name: 'admin-dashboard', meta: { title: 'Dashboard' }, component: () => import('@/views/admin/DashboardView.vue') },
      { path: 'appointments', name: 'admin-appointments', meta: { title: 'Appointments' }, component: () => import('@/views/admin/AppointmentsView.vue') },
      { path: 'doctors', name: 'admin-doctors', meta: { title: 'Doctors' }, component: () => import('@/views/admin/DoctorsView.vue') },
      { path: 'patients', name: 'admin-patients', meta: { title: 'Patients' }, component: () => import('@/views/admin/PatientsView.vue') },
      { path: 'departments', name: 'admin-departments', meta: { title: 'Departments' }, component: () => import('@/views/admin/DepartmentsView.vue') },
      { path: 'rooms', name: 'admin-rooms', meta: { title: 'Rooms' }, component: () => import('@/views/admin/RoomsView.vue') },
    ],
  },
  {
    path: '/doctor',
    component: PortalLayout,
    meta: { role: 'doctor' },
    children: [
      { path: '', name: 'doctor-dashboard', meta: { title: 'Today' }, component: () => import('@/views/doctor/DashboardView.vue') },
      { path: 'appointments', name: 'doctor-appointments', meta: { title: 'Appointments' }, component: () => import('@/views/doctor/AppointmentsView.vue') },
      { path: 'appointments/:id', name: 'doctor-appointment', meta: { title: 'Appointment' }, component: () => import('@/views/doctor/AppointmentDetailView.vue') },
      { path: 'availability', name: 'doctor-availability', meta: { title: 'Availability' }, component: () => import('@/views/doctor/AvailabilityView.vue') },
      { path: 'rooms', name: 'doctor-rooms', meta: { title: 'Rooms' }, component: () => import('@/views/doctor/RoomsView.vue') },
    ],
  },
  {
    path: '/patient',
    component: PortalLayout,
    meta: { role: 'patient' },
    children: [
      { path: '', name: 'patient-dashboard', meta: { title: 'Home' }, component: () => import('@/views/patient/DashboardView.vue') },
      { path: 'book', name: 'patient-book', meta: { title: 'Book an appointment' }, component: () => import('@/views/patient/BookView.vue') },
      { path: 'history', name: 'patient-history', meta: { title: 'History' }, component: () => import('@/views/patient/HistoryView.vue') },
      { path: 'appointments/:id', name: 'patient-appointment', meta: { title: 'Appointment' }, component: () => import('@/views/patient/AppointmentDetailView.vue') },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.guestOnly && auth.isAuthenticated) return homeFor(auth.userRole)
  if (to.meta.role && !auth.isAuthenticated) return { name: 'login' }
  if (to.meta.role && to.meta.role !== auth.userRole) return homeFor(auth.userRole)
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | LC Hospital` : 'LC Hospital'
})

export default router
