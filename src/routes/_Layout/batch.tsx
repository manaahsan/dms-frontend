import { useAuth } from "@/auth";
import CreateBatchForm from "@/components/modal/CreateBatch";
import { DataTable } from "@/components/shared/Table";
import { Button } from "@/components/ui/button";
import { columns, data } from "@/lib/helper";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_Layout/batch")({
  component: RouteComponent,
});

function RouteComponent() {
  const { batches,setIsCreateBatchOpen } = useAuth();
  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Batch</h1>
        <Button
          className="bg-[#172067] hover:bg-[#172067]/80"
          onClick={() => setIsCreateBatchOpen(true)}
        >
          Create Batch
        </Button>
      </div>
      <div className="mt-6">
        <DataTable columns={columns} data={batches} />
      </div>

      <CreateBatchForm />
    </div>
  );
}
