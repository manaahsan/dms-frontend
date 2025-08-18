import * as React from "react";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ---- UI (4 levels up from routes/_Layout/batches/$batchId/) ----
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../../../../components/ui/dialog";

// ---- API (matches your backend) ----
import {
  listDocuments,
  uploadDocuments,
  indexDocument,            // renamed from markIndexed
  qcDocument,
  deleteDocument,
  getHistory,               // optional (not used below, but available)
  type Doc,
  type PageResponse,
} from "../../../../apis/document";

// Route MUST match where you navigate from Departments
export const Route = createFileRoute("/_Layout/batches/$batchId/documents")({
  component: Page,
});

function Page() {
  const { batchId } = useParams({ from: "/_Layout/batches/$batchId/documents" });
  const id = Number(batchId);
  const qc = useQueryClient();

  const [tab, setTab] = React.useState<"upload" | "indexing" | "qc">("upload");
  const [files, setFiles] = React.useState<File[]>([]);
  const [viewer, setViewer] = React.useState<Doc | null>(null);

  // fetch documents for the selected stage
  const { data, isLoading, isError } = useQuery<PageResponse<Doc>>({
    queryKey: ["docs", id, tab],
    queryFn: () => listDocuments({ batchId: id, stage: tab, page: 0, size: 20 }),
    enabled: Number.isFinite(id),
  });

  // upload
  const uploadMut = useMutation({
    mutationFn: (fs: File[]) => uploadDocuments(id, fs),
    onSuccess: () => {
      setFiles([]);
      qc.invalidateQueries({ queryKey: ["docs", id] });
    },
  });

  // index
  const indexMut = useMutation({
    mutationFn: (docId: number) => indexDocument(docId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docs", id] }),
  });

  // qc approve / reject
  const approveMut = useMutation({
    mutationFn: (docId: number) => qcDocument(docId, "APPROVE"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docs", id] }),
  });
  const rejectMut = useMutation({
    mutationFn: (docId: number) => qcDocument(docId, "REJECT", "Rejected by reviewer"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docs", id] }),
  });

  // delete
  const deleteMut = useMutation({
    mutationFn: (docId: number) => deleteDocument(docId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docs", id] }),
  });

  return (
    <div className="space-y-6 px-6 py-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Tab label="Upload" value="upload" active={tab === "upload"} onClick={() => setTab("upload")} />
          <Tab label="Indexing" value="indexing" active={tab === "indexing"} onClick={() => setTab("indexing")} />
          <Tab label="Quality Check" value="qc" active={tab === "qc"} onClick={() => setTab("qc")} />
        </div>
      </div>

      {tab === "upload" && (
        <div className="rounded-md border p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Input
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
            <Button
              disabled={!files.length || uploadMut.isPending}
              onClick={() => uploadMut.mutate(files)}
            >
              {uploadMut.isPending ? "Uploading..." : "Upload"}
            </Button>
          </div>
          <List
            docs={data?.content || []}
            loading={isLoading}
            error={isError}
            onPreview={setViewer}
            actions={(d) => (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => deleteMut.mutate(d.id)}
              >
                Delete
              </Button>
            )}
          />
        </div>
      )}

      {tab === "indexing" && (
        <div className="rounded-md border p-4">
          <List
            docs={data?.content || []}
            loading={isLoading}
            error={isError}
            onPreview={setViewer}
            actions={(d) => (
              <Button size="sm" onClick={() => indexMut.mutate(d.id)}>
                Mark Indexed
              </Button>
            )}
          />
        </div>
      )}

      {tab === "qc" && (
        <div className="rounded-md border p-4">
          <List
            docs={data?.content || []}
            loading={isLoading}
            error={isError}
            onPreview={setViewer}
            actions={(d) => (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => approveMut.mutate(d.id)}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => rejectMut.mutate(d.id)}
                >
                  Reject
                </Button>
              </div>
            )}
          />
        </div>
      )}

      {/* Simple preview dialog (use your own stream URL if you expose one) */}
      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
  <DialogContent className="max-w-5xl h-[80vh]">
    <DialogHeader>
      <DialogTitle>{viewer?.originalFileName ?? "Preview"}</DialogTitle>
      {/* a11y: satisfy Radix requirement */}
      <DialogDescription className="sr-only">
        Inline preview of the selected document.
      </DialogDescription>
    </DialogHeader>

    {viewer ? (
      <iframe
        title="Document preview"
        src={`${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080"}/api/documents/${viewer.id}/stream`}
        className="w-full h-[70vh] border rounded"
      />
    ) : null}
  </DialogContent>
</Dialog>

    </div>
  );
}

function Tab(props: { label: string; value: string; active: boolean; onClick: () => void }) {
  return (
    <Button variant={props.active ? "default" : "outline"} onClick={props.onClick}>
      {props.label}
    </Button>
  );
}

function List({
  docs,
  loading,
  error,
  onPreview,
  actions,
}: {
  docs: Doc[];
  loading: boolean;
  error: boolean;
  onPreview: (d: Doc) => void;
  actions: (d: Doc) => React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-md border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="text-left p-3">File</th>
            <th className="text-left p-3">Size</th>
            <th className="text-left p-3">Status</th>
            <th className="p-3 w-[260px]">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td className="p-4" colSpan={4}>
                Loading…
              </td>
            </tr>
          )}
          {error && !loading && (
            <tr>
              <td className="p-4 text-red-600" colSpan={4}>
                Failed to load
              </td>
            </tr>
          )}
          {!loading && !error && docs.length === 0 && (
            <tr>
              <td className="p-4 text-muted-foreground" colSpan={4}>
                No files.
              </td>
            </tr>
          )}
          {docs.map((d) => (
            <tr key={d.id} className="border-t">
              <td className="p-3">{d.originalFileName ?? "-"}</td>
              <td className="p-3">{formatMB(d.sizeBytes)}</td>
              <td className="p-3">{d.status}</td>
              <td className="p-3">
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" size="sm" onClick={() => onPreview(d)}>
                    View
                  </Button>
                  {actions(d)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatMB(bytes: number) {
  if (!Number.isFinite(bytes)) return "-";
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
