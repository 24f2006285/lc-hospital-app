import client from './client'

export const login = async (payload) => (await client.post('/login', payload)).user
export const register = async (payload) => (await client.post('/register', payload)).user
export const logout = () => client.post('/logout')
