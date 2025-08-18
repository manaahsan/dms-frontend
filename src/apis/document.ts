import { http } from "./http";

export type Doc = {
  id: number;
  batchId: number;
  originalFileName: string | null;
  contentType: string | null;
  sizeBytes: number;
  storagePath: string;
  status: "UPLOADED" | "INDEXED" | "APPROVED" | "REJECTED" | string;
  uploadedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type History = {
  id: number;
  documentId: number;
  action: string;
  message: string | null;
  performedBy: string | null;
  timestamp: string; // ISO
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export async function listDocuments(params: {
  batchId: number;
  stage: "upload" | "indexing" | "qc";
  page?: number;
  size?: number;
}): Promise<PageResponse<Doc>> {
  const { batchId, stage, page = 0, size = 20 } = params;
  const { data } = await http.get(`/api/batches/${batchId}/documents`, {
    params: { stage, page, size },
  });
  return data;
}

export async function uploadDocuments(batchId: number, files: File[]) {
  const fd = new FormData();
  files.forEach((f) => fd.append("files", f)); // must be "files" to match @RequestPart("files")
  // Let axios set Content-Type with the proper boundary
  const { data } = await http.post(`/api/batches/${batchId}/documents/upload`, fd);
  return data as Doc[];
}

export async function indexDocument(docId: number) {
  const { data } = await http.post(`/api/documents/${docId}/index`);
  return data as Doc;
}

export async function qcDocument(
  docId: number,
  action: "APPROVE" | "REJECT",
  reason?: string
) {
  const body = reason ? { action, reason } : { action };
  const { data } = await http.post(`/api/documents/${docId}/qc`, body);
  return data as Doc;
}

export async function deleteDocument(docId: number) {
  const { data } = await http.delete(`/api/documents/${docId}`);
  return data;
}

export async function getHistory(docId: number) {
  const { data } = await http.get(`/api/documents/${docId}/history`);
  return data as History[];
}
