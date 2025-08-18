import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

// Types for the UI below
type Department = {
  name: string;
  shortCode: string;
};

// A tiny helper that tries two common backends:
// 1) /api/departments -> [{name, shortCode}]
// 2) /api/batches?size=1000 -> we derive unique departments from batches
async function fetchDepartments(): Promise<Department[]> {
  // Try a first-class departments endpoint
  try {
    const r = await fetch("/api/departments");
    if (r.ok) {
      const data = await r.json();
      // Normalize keys just in case
      return (data as any[]).map((d) => ({
        name: d.name ?? d.departmentName ?? d.title ?? String(d.shortCode || ""),
        shortCode: d.shortCode ?? d.code ?? d.departmentShortCode ?? d.slug ?? "",
      }));
    }
  } catch {}

  // Fallback: derive from batches
  try {
    const r = await fetch("/api/batches?size=1000");
    if (r.ok) {
      const data = await r.json();
      // Expecting Page-like or plain list; normalize both
      const list: any[] = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
      const map = new Map<string, string>();
      for (const b of list) {
        const code = b.departmentShortCode ?? b.shortCode ?? b.code;
        const name = b.departmentName ?? b.name ?? code ?? "Department";
        if (code) map.set(String(code), String(name));
      }
      return Array.from(map.entries()).map(([shortCode, name]) => ({ shortCode, name }));
    }
  } catch {}

  // Nothing found – return an empty list
  return [];
}

export const Route = createFileRoute("/document")({
  component: DocumentDepartmentsPage,
});

function DocumentDepartmentsPage() {
  const nav = useNavigate();
  const [loading, setLoading] = React.useState(true);
  const [depts, setDepts] = React.useState<Department[]>([]);
  const [q, setQ] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    fetchDepartments().then((rows) => {
      if (!alive) return;
      setDepts(rows);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return depts;
    return depts.filter(
      (d) =>
        d.name.toLowerCase().includes(term) ||
        d.shortCode.toLowerCase().includes(term)
    );
  }, [q, depts]);

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold">Departments</h1>
        <div className="flex-1 max-w-xl ml-auto">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search here"
            className="w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-sm text-gray-500">No departments found.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => (
            <div
              key={d.shortCode}
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-100" />
                <div>
                  <div className="font-medium">{d.name}</div>
                  <div className="text-xs uppercase tracking-wide text-gray-500">
                    {d.shortCode}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <button
                  onClick={() =>
                    nav({
                      to: "/document/$dept",
                      params: { dept: d.shortCode },
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Open Folder <span aria-hidden>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <footer className="mt-10 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} DMS System. All rights reserved.
      </footer>
    </div>
  );
}

export default Route;
