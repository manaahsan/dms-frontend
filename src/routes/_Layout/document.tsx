import { createFileRoute, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listBatches, createBatch, type Batch } from "../../apis/batch";

// shadcn/ui — use relative imports (no @ alias)
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";


export const Route = createFileRoute("/_Layout/document")({
  component: DocumentDepartmentsPage,
});

const DEPT_OPTIONS = [
  "LEGAL",
  "FIN",
  "ENG",
  "HR",
  "SALES",
  "MKT",
  "IT",
  "OPS",
];

function DocumentDepartmentsPage() {
  const qc = useQueryClient();
  const nav = useNavigate();
  const [open, setOpen] = React.useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["batches", "departments"],
    queryFn: () => listBatches({ page: 0, size: 100 }),
  });

  // one card per department (dedupe)
  const rows = React.useMemo(() => {
    const uniq = new Map<string, Batch>();
    data?.content?.forEach((b) => {
      const key = b.departmentShortCode?.trim();
      if (key && !uniq.has(key)) uniq.set(key, b);
    });
    return Array.from(uniq.values());
  }, [data]);

  const createMut = useMutation({
    mutationFn: async (dept: string) =>
      createBatch({
        name: `${dept} Root`,
        departmentShortCode: dept,
        path: `/sites/CompanyDocuments/${dept}`,
      }),
    onSuccess: () => {
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["batches", "departments"] });
    },
  });

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Departments</h2>
        <Button onClick={() => setOpen(true)}>Create Department</Button>
      </div>

      <div className="mt-8">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {isError && <p className="text-sm text-red-600">Failed to load departments</p>}
        {!isLoading && !isError && rows.length === 0 && (
          <p className="text-sm text-muted-foreground">No departments found.</p>
        )}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((b) => (
            <div key={b.departmentShortCode} className="rounded-xl border p-4 bg-white">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted" />
                <div>
                  <div className="font-medium">{prettyDept(b.departmentShortCode)}</div>
                  <div className="text-xs text-muted-foreground">{b.departmentShortCode}</div>
                </div>
              </div>

              <div className="mt-4">
              <Button
  variant="ghost"
  size="sm"
  onClick={() =>
    nav({
      to: "/batches/$batchId/documents",
      params: { batchId: String(b.id) },
    })
  }
>
  Open Folder →
</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateDepartmentDialog
        open={open}
        onOpenChange={setOpen}
        onCreate={(dept) => createMut.mutate(dept)}
        busy={createMut.isPending}
      />
    </div>
  );
}

function prettyDept(code: string) {
  const map: Record<string, string> = {
    LEGAL: "Legal",
    FIN: "Finance",
    ENG: "Engineering",
    HR: "Human Resources",
    SALES: "Sales",
    MKT: "Marketing",
    IT: "IT",
    OPS: "Operations",
  };
  return map[code] || code;
}

function CreateDepartmentDialog({
  open,
  onOpenChange,
  onCreate,
  busy,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (dept: string) => void;
  busy: boolean;
}) {
  const [dept, setDept] = React.useState<string>("");

  React.useEffect(() => {
    if (!open) setDept("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create Department</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 pt-2">
          <Label>Department</Label>
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger>
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              {DEPT_OPTIONS.map((d) => (
                <SelectItem key={d} value={d}>
                  {prettyDept(d)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-5 flex justify-end">
          <Button onClick={() => dept && onCreate(dept)} disabled={!dept || busy}>
            {busy ? "Creating…" : "Create Department"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
