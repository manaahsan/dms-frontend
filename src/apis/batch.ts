// src/apis/batch.ts
import { http } from "./http";

export type Batch = {
  id: number;
  name: string;
  departmentShortCode: string;
  path: string;
  status: "ACTIVE" | "INACTIVE" | "ARCHIVED" | string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export async function listBatches(params?: {
  page?: number;
  size?: number;
  q?: string;
  status?: string;
}) {
  const { page = 0, size = 20, q, status } = params || {};
  const { data } = await http.get("/api/batches", {
    params: { page, size, q, status },
  });
  return data as PageResponse<Batch>;
}

// Needed by the UI (fixes earlier "no export named createBatch" error)
export async function createBatch(payload: {
  name: string;
  departmentShortCode: string;
  path: string;
}) {
  const { data } = await http.post("/api/batches", payload);
  return data as Batch;
}

export async function updateBatch(id: number, payload: Partial<Batch>) {
  const { data } = await http.put(`/api/batches/${id}`, payload);
  return data as Batch;
}

export async function deleteBatch(id: number) {
  await http.delete(`/api/batches/${id}`);
  return true;
}
