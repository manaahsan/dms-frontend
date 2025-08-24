// components
import { DataTable } from "@/components/shared/DataTable";
import Stats from "@/components/shared/Stats";
import { CustomLineChart } from "@/components/shared/CustomLineChart";

// helper
import { departmentsUserColumns, stats, usersStats } from "@/lib/helper";
import { Filter } from "./components/Filter";

export const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 mb-6">
        {" "}
        <Stats stats={stats} />
      </div>

      <div className="">
        <Filter />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-muted/80 rounded-xl w-full shadow px-2 py-4 col-span-2">
          <CustomLineChart />
        </div>
        <div className="bg-muted/80 rounded-xl shadow p-4 col-span-1">
          <div className="space-y-4">
            <Stats stats={usersStats} />
          </div>
        </div>
      </div>
      <div className="">
        <DataTable data={stats} columns={departmentsUserColumns} />
      </div>
    </div>
  );
};
