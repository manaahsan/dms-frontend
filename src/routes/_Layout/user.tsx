import { useAuth } from "@/auth";
import CreateUserForm from "@/components/modal/CreateUser";
import { DataTable } from "@/components/shared/Table";
import { Button } from "@/components/ui/button";
import { columns, columnsUser, dataUser } from "@/lib/helper";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_Layout/user")({
  component: RouteComponent,
});

function RouteComponent() {
  const { users, setIsCreateUserOpen } = useAuth();
  return (
    <div>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">User</h1>
        <Button
          className="bg-[#172067] hover:bg-[#172067]/80"
          onClick={() => setIsCreateUserOpen(true)}
        >
          Create User
        </Button>
      </div>
      <div className="mt-6">
        <DataTable columns={columnsUser} data={users} />
      </div>
      <CreateUserForm />
    </div>
  );
}
