import { useAuth } from "@/auth";
import { CreateDepartment } from "@/components/modal/CreateDepartment";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_Layout/document/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { setIsCreatedDepartmentOpen, departmentList } = useAuth();
  return (
    <>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Departments</h1>
        <Button
          className="bg-[#172067] hover:bg-[#172067]/80"
          onClick={() => setIsCreatedDepartmentOpen(true)}
        >
          Create Department
        </Button>

        <CreateDepartment />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-10">
        {departmentList.length === 0 ? (
          <p className="text-gray-500 col-span-full flex justify-center items-center h-screen">
            No departments found.
          </p>
        ) : (
          departmentList.map((dept) => (
            <div
              key={dept.id}
              className="group relative cursor-pointer rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-blue-500 hover:ring-1 hover:ring-blue-300"
            >
              <Link to="/_Layout/batches/$batchId/documents" params={{ batchId: dept.id.toString() }}>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 text-blue-600 p-3 rounded-full">
                    📁
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-800 group-hover:text-blue-600">
                      {dept.name}
                    </h2>
                    <p className="text-xs text-gray-500">{dept.shortCode}</p>
                  </div>
                </div>
                <div className="text-[10px] px-2 py-1 bg-gray-100 text-gray-500 rounded-full">
                  {dept.shortCode}{" "}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-blue-600 group-hover:underline">
                <span>Open Folder</span>
                <svg
                  className="w-4 h-4 text-blue-600 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
              </Link>

            </div>
          ))
        )}
      </div>
    </>
  );
}
