import * as React from "react";
import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { listBatches, createBatch, type Batch } from "@/apis/batch";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_Layout/document/$dept")({
  component: ResolveDeptRoute,
});

function ResolveDeptRoute() {
  const { dept } = useParams({ from: "/_Layout/document/$dept" });
  const nav = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["batches", "byDept", dept],
    // If you have a backend filter like ?department=SALES, use that instead.
    queryFn: () => listBatches({ page: 0, size: 100 }),
  });

  // pick the first batch matching this department code
  const target: Batch | undefined = React.useMemo(
    () => data?.content?.find((b) => b.departmentShortCode === dept),
    [data, dept]
  );

  // redirect when found
  React.useEffect(() => {
    if (target) {
      nav({
        to: "/_Layout/batches/$batchId/documents",
        params: { batchId: String(target.id) },
        replace: true,
      });
    }
  }, [target, nav]);

  const createMut = useMutation({
    mutationFn: async () =>
      createBatch({
        name: `${dept} Root`,
        departmentShortCode: dept!,
        path: `/sites/CompanyDocuments/${dept}`,
      }),
    onSuccess: async (b) => {
      await refetch();
      nav({
        to: "/_Layout/batches/$batchId/documents",
        params: { batchId: String(b.id) },
        replace: true,
      });
    },
  });

  if (isLoading) return <PageShell><p className="text-sm text-muted-foreground">Loading…</p></PageShell>;
  if (isError)   return <PageShell><p className="text-sm text-red-600">Failed to load. Try again.</p></PageShell>;

  // If we’re here, no batch yet for this dept
  return (
    <PageShell>
      <h2 className="text-xl font-semibold mb-2">{prettyDept(dept!)} Department</h2>
      <p className="text-sm text-muted-foreground mb-4">
        No folder (batch) exists yet for <span className="font-medium">{dept}</span>.
      </p>
      <Button onClick={() => createMut.mutate()} disabled={createMut.isPending}>
        {createMut.isPending ? "Creating…" : `Create ${dept} Root Folder`}
      </Button>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return <div className="px-6 py-6">{children}</div>;
}

function prettyDept(code: string) {
  const map: Record<string, string> = {
    LEGAL: "Legal", FIN: "Finance", ENG: "Engineering", HR: "Human Resources",
    SALES: "Sales", MKT: "Marketing", IT: "IT", OPS: "Operations",
  };
  return map[code] || code;
}
