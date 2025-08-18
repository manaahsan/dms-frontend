import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";

// API
import { listBatches, updateBatch, deleteBatch, type Batch } from "../../apis/batch";

// UI (relative imports because this file lives under routes/_Layout/)
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "../../components/ui/select";

// Your Create modal (keep using your existing one)
import CreateBatchForm from "../../components/modal/CreateBatch";

export const Route = createFileRoute("/_Layout/batch")({
  component: BatchPage,
});

function BatchPage() {
  const [rows, setRows] = React.useState<Batch[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [openCreate, setOpenCreate] = React.useState(false);

  // view/edit/delete dialog state
  const [viewing, setViewing] = React.useState<Batch | null>(null);
  const [editing, setEditing] = React.useState<Batch | null>(null);
  const [deleting, setDeleting] = React.useState<Batch | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);

  const fetchRows = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listBatches({ page: 0, size: 20 });
      setRows(data.content);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load batches");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchRows();
  }, []);

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Batch</h2>
        <Button onClick={() => setOpenCreate(true)}>Create Batch</Button>
      </div>

      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-2 w-64">Department</th>
              <th className="text-left px-4 py-2">Path</th>
              <th className="text-left px-4 py-2 w-[260px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-3" colSpan={3}>
                  Loading…
                </td>
              </tr>
            )}
            {error && !loading && (
              <tr>
                <td className="px-4 py-3 text-red-600" colSpan={3}>
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && rows.length === 0 && (
              <tr>
                <td className="px-4 py-3 text-gray-500" colSpan={3}>
                  No batches found
                </td>
              </tr>
            )}
            {!loading &&
              !error &&
              rows.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-4 py-3">{r.departmentShortCode}</td>
                  <td className="px-4 py-3">{r.path}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setViewing(r)}>
                        View
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setEditing(r)}>
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleting(r)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* CREATE (your existing modal) */}
      <CreateBatchForm
        open={openCreate}
        onOpenChange={setOpenCreate}
        onCreated={fetchRows}
      />

      {/* VIEW */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batch details</DialogTitle>
            <DialogDescription>Read-only details for this batch.</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid gap-3">
              <Field label="Department" value={viewing.departmentShortCode} />
              <Field label="Name" value={viewing.name} />
              <Field label="Path" value={viewing.path} />
              <Field label="Status" value={viewing.status} />
              <Field
                label="Created"
                value={new Date(viewing.createdAt).toLocaleString()}
              />
              <Field
                label="Updated"
                value={new Date(viewing.updatedAt).toLocaleString()}
              />
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewing(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit batch</DialogTitle>
            <DialogDescription>Update name, path, or status.</DialogDescription>
          </DialogHeader>

          {editing && (
            <EditForm
              batch={editing}
              saving={saving}
              onCancel={() => setEditing(null)}
              onSave={async (vals) => {
                try {
                  setSaving(true);
                  await updateBatch(editing.id, vals);
                  setEditing(null);
                  fetchRows();
                } catch (e: any) {
                  alert(e?.message ?? "Failed to update");
                } finally {
                  setSaving(false);
                }
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* DELETE (uses Dialog, not AlertDialog, to avoid missing file) */}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this batch?</DialogTitle>
            <DialogDescription>
              This action cannot be undone.{" "}
              <span className="font-medium">
                {deleting?.name || deleting?.departmentShortCode}
              </span>{" "}
              will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={removing} onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={removing}
              onClick={async () => {
                if (!deleting) return;
                try {
                  setRemoving(true);
                  await deleteBatch(deleting.id);
                  setDeleting(null);
                  fetchRows();
                } catch (e: any) {
                  alert(e?.message ?? "Failed to delete");
                } finally {
                  setRemoving(false);
                }
              }}
            >
              {removing ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid gap-1">
      <Label>{label}</Label>
      <Input value={value ?? ""} readOnly />
    </div>
  );
}

function EditForm({
  batch,
  onSave,
  onCancel,
  saving,
}: {
  batch: Batch;
  onSave: (values: Partial<Pick<Batch, "name" | "path" | "status">>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [name, setName] = React.useState(batch.name ?? "");
  const [path, setPath] = React.useState(batch.path ?? "");
  const [status, setStatus] = React.useState(batch.status ?? "ACTIVE");

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ name: name.trim(), path: path.trim(), status });
      }}
    >
      <div className="grid gap-1">
        <Label>Department</Label>
        <Input value={batch.departmentShortCode} readOnly />
      </div>

      <div className="grid gap-1">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="grid gap-1">
        <Label htmlFor="path">Path</Label>
        <Input id="path" value={path} onChange={(e) => setPath(e.target.value)} />
      </div>

      <div className="grid gap-1">
        <Label>Status</Label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Choose status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">ACTIVE</SelectItem>
            <SelectItem value="INACTIVE">INACTIVE</SelectItem>
            <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
