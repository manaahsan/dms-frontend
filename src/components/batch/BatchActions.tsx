// src/components/batch/BatchActions.tsx
import * as React from "react";
import { Batch, updateBatch, deleteBatch } from "@/apis/batch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";

type Props = {
  row: Batch;
  onChanged: () => void;
};

export default function BatchActions({ row, onChanged }: Props) {
  const [openView, setOpenView] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  const [openDel, setOpenDel] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const form = useForm({
    defaultValues: {
      name: row.name ?? "",
      path: row.path ?? "",
      status: row.status ?? "ACTIVE",
    },
  });

  async function onSubmit(values: any) {
    try {
      setSaving(true);
      await updateBatch(row.id, values);
      setOpenEdit(false);
      onChanged();
    } catch (e) {
      console.error("edit failed", e);
      alert("Failed to update batch");
    } finally {
      setSaving(false);
    }
  }

  async function doDelete() {
    try {
      await deleteBatch(row.id);
      setOpenDel(false);
      onChanged();
    } catch (e) {
      console.error("delete failed", e);
      alert("Failed to delete batch");
    }
  }

  return (
    <div className="flex items-center gap-1">
      {/* View */}
      <Button size="sm" variant="ghost" onClick={() => setOpenView(true)}>
        <Eye className="h-4 w-4" />
      </Button>
      <Dialog open={openView} onOpenChange={setOpenView}>
        <DialogContent aria-describedby="view-batch-desc">
          <DialogHeader>
            <DialogTitle>Batch details</DialogTitle>
            <DialogDescription id="view-batch-desc">
              Read-only view.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 text-sm">
            <Row label="ID" value={row.id} />
            <Row label="Name" value={row.name} />
            <Row label="Department" value={row.departmentShortCode} />
            <Row label="Path" value={row.path} />
            <Row label="Status" value={row.status} />
            <Row
              label="Created"
              value={new Date(row.createdAt).toLocaleString()}
            />
            <Row
              label="Updated"
              value={new Date(row.updatedAt).toLocaleString()}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Button size="sm" variant="ghost" onClick={() => setOpenEdit(true)}>
        <Pencil className="h-4 w-4" />
      </Button>
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent aria-describedby="edit-batch-desc">
          <DialogHeader>
            <DialogTitle>Edit batch</DialogTitle>
            <DialogDescription id="edit-batch-desc">
              Update name, path, or status.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-1">
              <label className="text-sm font-medium">Name</label>
              <Input {...form.register("name", { required: true })} />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Path</label>
              <Input {...form.register("path", { required: true })} />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={form.watch("status")}
                onValueChange={(v) => form.setValue("status", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                  <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenEdit(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Button size="sm" variant="ghost" onClick={() => setOpenDel(true)}>
        <Trash2 className="h-4 w-4" />
      </Button>
      <AlertDialog open={openDel} onOpenChange={setOpenDel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete batch?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. It will permanently remove “
              {row.name}”.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-600"
              onClick={doDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="text-muted-foreground">{label}</div>
      <div className="col-span-2 break-all">{value as any}</div>
    </div>
  );
}
