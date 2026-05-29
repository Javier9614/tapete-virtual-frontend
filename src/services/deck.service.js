import api from './api'

export const getDecks    = ()           => api.get('/api/decks')
export const getDeck     = (id)         => api.get(`/api/decks/${id}`)
export const createDeck  = (data)       => api.post('/api/decks', data)
export const updateDeck  = (id, data)   => api.put(`/api/decks/${id}`, data)
export const deleteDeck  = (id)         => api.delete(`/api/decks/${id}`)
