import { apiClient } from './client'

const TRAINING_PROGRAMS_ENDPOINT = '/training/programs/'

export const trainingApi = {
  async getTrainingPrograms(params = {}) {
    const query = new URLSearchParams()
    if (params.search) query.append('search', params.search)
    if (params.status) query.append('status', params.status)
    if (params.ordering) query.append('ordering', params.ordering)

    const endpoint = `${TRAINING_PROGRAMS_ENDPOINT}${query.toString() ? `?${query.toString()}` : ''}`
    const res = await apiClient(endpoint)
    if (!res.ok) throw new Error('Failed to fetch training programs')
    return res.json()
  },

  async getTrainingProgram(id) {
    const res = await apiClient(`${TRAINING_PROGRAMS_ENDPOINT}${id}/`)
    if (!res.ok) throw new Error('Failed to fetch training program details')
    return res.json()
  },

  async createTrainingProgram(data) {
    const res = await apiClient(TRAINING_PROGRAMS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    const result = await res.json()
    if (!res.ok) {
      const err = Object.values(result)[0]
      throw new Error(Array.isArray(err) ? err[0] : err || 'Failed to create training program')
    }
    return result
  },

  async updateTrainingProgram(id, data) {
    const res = await apiClient(`${TRAINING_PROGRAMS_ENDPOINT}${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    const result = await res.json()
    if (!res.ok) {
      const err = Object.values(result)[0]
      throw new Error(Array.isArray(err) ? err[0] : err || 'Failed to update training program')
    }
    return result
  },

  async deleteTrainingProgram(id) {
    const res = await apiClient(`${TRAINING_PROGRAMS_ENDPOINT}${id}/`, {
      method: 'DELETE',
    })
    if (!res.ok) throw new Error('Failed to delete training program')
    return true
  },

  async getProgramEnrollments(id) {
    const res = await apiClient(`${TRAINING_PROGRAMS_ENDPOINT}${id}/enrollments/`)
    if (!res.ok) throw new Error('Failed to fetch program enrollments')
    return res.json()
  },

  async bulkEnroll(id, data) {
    const res = await apiClient(`${TRAINING_PROGRAMS_ENDPOINT}${id}/bulk_enroll/`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    const contentType = res.headers.get('content-type') || ''
    const result = contentType.includes('application/json') ? await res.json() : {}
    if (!res.ok) throw new Error(result.detail || 'Failed to enroll participants')
    return result
  },
}
