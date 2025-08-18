// src/pages/batch.tsx
import * as React from "react";
import { listBatches, Batch } from "@/apis/batch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CreateBatchForm from "@/components/batch/CreateBatch";
import BatchActions from "@/components/batch/BatchActions";

export default function BatchPage() {
  const [items, setItems] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [q, setQ] = React.useState("");

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      // ✅ First load like Postman (no q/status) to use backend defaults
      const res = await listBatches();
      setItems(res.content ?? []);
    } catch (e: any) {
      console.error("load batches failed", e?.response?.data || e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Search explicitly — only send q if non-empty
  const doSearch = async () => {
    setLoading(true);
    try {
      const term = q.trim();
      const res = term ? await listBatches({ q: term }) : await listBatches();
      setItems(res.content ?? []);
    } catch (e: any) {
      console.error("search failed", e?.response?.data || e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="px-6 pb-8">
      <div className="flex items-center justify-between gap-3 py-4">
        <h2 className="text-xl font-semibold">Batch</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search here"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-[340px]"
          />
          <Button onClick={doSearch}>Search</Button>

          <CreateBatchForm onCreated={load} />
        </div>
      </div>

      <div className="border rounded-md overflow-hidden">
        <HeaderRow />
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">
            {q ? "No results for your search." : "No batches found."}
          </div>
        ) : (
          items.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-12 items-center px-4 py-3 border-t text-sm"
            >
              <div className="col-span-4">
                {row.name || row.departmentShortCode}
              </div>
              <div className="col-span-5 truncate">{row.path}</div>
              <div className="col-span-2">{row.status}</div>
              <div className="col-span-1 flex justify-end">
                <BatchActions row={row} onChanged={load} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function HeaderRow() {
  return (
    <div className="grid grid-cols-12 px-4 py-3 text-sm font-medium text-muted-foreground bg-muted/30">
      <div className="col-span-4">Department / Name</div>
      <div className="col-span-5">Path</div>
      <div className="col-span-2">Status</div>
      <div className="col-span-1 text-right">Actions</div>
    </div>
  );
}
