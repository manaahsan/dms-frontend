import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBatch, deleteBatch, type Batch } from "../../apis/batch";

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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";

export default function RowActions({ batch }: { batch: Batch }) {
  const qc = useQueryClient();

  const [viewOpen, setViewOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [delOpen, setDelOpen] = React.useState(false);

  const [name, setName] = React.useState(batch.name ?? "");
  const [path, setPath] = React.useState(batch.path ?? "");
  const [status, setStatus] = React.useState(batch.status ?? "ACTIVE");

  React.useEffect(() => {
    if (editOpen) {
      setName(batch.name ?? "");
      setPath(batch.path ?? "");
      setStatus(batch.status ?? "ACTIVE");
    }
  }, [editOpen, batch]);

  const editMut = useMutation({
    mutationFn: () =>
      updateBatch(batch.id, { name: name.trim(), path: path.trim(), status }),
    onSuccess: () => {
      setEditOpen(false);
      qc.invalidateQueries({ queryKey: ["batches"] });
    },
  });

  const delMut = useMutation({
    mutationFn: () => deleteBatch(batch.id),
    onSuccess: () => {
      setDelOpen(false);
      qc.invalidateQueries({ queryKey: ["batches"] });
    },
  });

  return (
    <>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setViewOpen(true)}>
          View
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setEditOpen(true)}>
          Edit
        </Button>
        <Button size="sm" variant="destructive" onClick={() => setDelOpen(true)}>
          Delete
        </Button>
      </div>

      {/* View */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Batch details</DialogTitle>
            <DialogDescription>Read-only information.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <Label>Department</Label>
              <Input value={batch.departmentShortCode} readOnly />
            </div>
            <div className="grid gap-1">
              <Label>Name</Label>
              <Input value={batch.name} readOnly />
            </div>
            <div className="grid gap-1">
              <Label>Path</Label>
              <Input value={batch.path} readOnly />
            </div>
            <div className="grid gap-1">
              <Label>Status</Label>
              <Input value={batch.status} readOnly />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit batch</DialogTitle>
            <DialogDescription>Update name, path, or status.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              editMut.mutate();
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
              <Button type="submit" disabled={editMut.isPending}>
                {editMut.isPending ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <AlertDialog open={delOpen} onOpenChange={setDelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this batch?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={delMut.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => delMut.mutate()} disabled={delMut.isPending}>
              {delMut.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
