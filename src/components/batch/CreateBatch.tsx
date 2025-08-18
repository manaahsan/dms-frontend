// src/components/batch/CreateBatch.tsx
import * as React from "react";
import { useForm } from "react-hook-form";
import { createBatch } from "@/apis/batch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type FormValues = {
  departmentShortCode: string;
  path: string;
  name?: string;
};

export default function CreateBatchForm({
  onCreated,
}: {
  onCreated?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      departmentShortCode: "",
      path: "",
      name: "",
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      setSaving(true);
      await createBatch({
        departmentShortCode: values.departmentShortCode.trim(),
        path: values.path.trim(),
        name: values.name?.trim() || `${values.departmentShortCode.trim()} Root`,
      });
      setOpen(false);
      reset();
      onCreated?.();
    } catch (e) {
      console.error("create failed", e);
      alert("Failed to create batch");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Batch</Button>
      </DialogTrigger>

      <DialogContent aria-describedby="create-batch-desc">
        <DialogHeader>
          <DialogTitle>Create Batch</DialogTitle>
          <DialogDescription id="create-batch-desc">
            Provide department short code and the SharePoint path.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-1">
            <label className="text-sm font-medium">Department Short Code</label>
            <Input
              placeholder="e.g., LEGAL or FIN"
              {...register("departmentShortCode", { required: true })}
            />
            {errors.departmentShortCode && (
              <p className="text-xs text-red-600">Required</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Path</label>
            <Input
              placeholder="/sites/CompanyDocuments/LEGAL"
              {...register("path", { required: true })}
            />
            {errors.path && <p className="text-xs text-red-600">Required</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Name (optional)</label>
            <Input placeholder="LEGAL Root" {...register("name")} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Creating…" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
