import http from './http'

// --- Types from your backend DTOs ---
export type BatchResponse = {
  id: number
  name: string
  departmentShortCode: string
  path: string
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export async function listBatches(params: {
  page?: number
  size?: number
  status?: string
  q?: string
}): Promise<PageResponse<BatchResponse>> {
  const { page = 0, size = 20, status, q } = params || {}
  const res = await http.get('/api/batches', { params: { page, size, status, q } })
  return res.data
}

export async function createBatch(body: {
  name: string
  departmentShortCode: string
  path: string
}): Promise<BatchResponse> {
  const res = await http.post('/api/batches', body)
  return res.data
}

export async function updateBatch(
  id: number,
  body: Partial<Pick<BatchResponse, 'name' | 'path' | 'status'>>,
): Promise<BatchResponse> {
  const res = await http.put(`/api/batches/${id}`, body)
  return res.data
}

export async function deleteBatch(id: number): Promise<void> {
  await http.delete(`/api/batches/${id}`)
}
