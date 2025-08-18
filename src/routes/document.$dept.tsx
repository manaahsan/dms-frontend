import * as React from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";

type DocRow = {
  id: number | string;
  originalFileName: string;
  contentType?: string;
  sizeBytes?: number;
  status?: string;
  uploadedAt?: string;
};

async function fetchDeptBatches(dept: string) {
  // Optional helper if you want to list batches for this department
  try {
    const r = await fetch(`/api/batches?size=1000`);
    if (r.ok) {
      const data = await r.json();
      const list: any[] = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
      return list.filter(
        (b) =>
          (b.departmentShortCode ?? b.shortCode ?? b.code)?.toLowerCase() ===
          dept.toLowerCase()
      );
    }
  } catch {}
  return [];
}

async function fetchDocsForFirstBatch(dept: string): Promise<DocRow[]> {
  // Example: load documents from the "first" batch of this dept
  const batches = await fetchDeptBatches(dept);
  const first = batches[0];
  if (!first?.id) return [];

  try {
    const r = await fetch(`/api/batches/${first.id}/documents?page=0&size=50`);
    if (r.ok) {
      const data = await r.json();
      const list: any[] = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
      return list.map((d) => ({
        id: d.id,
        originalFileName: d.originalFileName ?? d.name ?? "document",
        contentType: d.contentType,
        sizeBytes: d.sizeBytes,
        status: d.status,
        uploadedAt: d.uploadedAt,
      }));
    }
  } catch {}
  return [];
}

export const Route = createFileRoute("/document/$dept")({
  component: DepartmentFolderPage,
});

function DepartmentFolderPage() {
  const { dept } = useParams({ from: "/document/$dept" });
  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<DocRow[]>([]);

  React.useEffect(() => {
    let alive = true;
    fetchDocsForFirstBatch(dept).then((docs) => {
      if (!alive) return;
      setRows(docs);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [dept]);

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-gray-500">
            <Link to="/document" className="hover:underline">
              Documents
            </Link>{" "}
            / <span className="font-medium">{dept}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold">{dept} Folder</h1>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="text-sm text-gray-500">No documents yet.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">File name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{r.originalFileName}</td>
                  <td className="px-4 py-3">{r.contentType ?? "-"}</td>
                  <td className="px-4 py-3">
                    {typeof r.sizeBytes === "number" ? formatBytes(r.sizeBytes) : "-"}
                  </td>
                  <td className="px-4 py-3">{r.status ?? "-"}</td>
                  <td className="px-4 py-3">
                    {r.uploadedAt ? new Date(r.uploadedAt).toLocaleString() : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default Route;
