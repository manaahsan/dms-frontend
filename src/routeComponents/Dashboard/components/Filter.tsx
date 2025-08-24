import { CustomSelect } from "@/components/shared/CustomSelect";

export const Filter = () => {
  return (
    <div className="flex flex-wrap gap-4">
      <CustomSelect
        placeholder="Filter by Department"
        options={[
          { label: "HR", value: "HR" },
          { label: "Finance", value: "Finance" },
          { label: "IT", value: "IT" },
          { label: "Operations", value: "Operations" },
          { label: "Sales", value: "Sales" },
        ]}
      />
      <CustomSelect
        placeholder="Filter by Days"
        options={[
          { label: "1 Day", value: "1 Day" },
          { label: "7 Days", value: "7 Days" },
          { label: "30 Days", value: "30 Days" },
        ]}
      />
    </div>
  );
};
