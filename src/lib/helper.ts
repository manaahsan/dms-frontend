import type { ColumnDef } from "@tanstack/react-table";
import type { Payment, StatsT } from "./types";
import type z from "zod";
import type { formSchema } from "@/components/modal/CreateUser";

export const columns: ColumnDef<Payment>[] = [
  {
    accessorKey: "department",
    header: "Department",
  },
  {
    accessorKey: "path",
    header: "Path",
  },
];

export type User = z.infer<typeof formSchema>;

export const columnsUser: ColumnDef<User>[] = [
  {
    accessorKey: "username",
    header: "Username",
  },
  {
    accessorKey: "department",
    header: "Department",
  },
  {
    accessorKey: "path",
    header: "Path",
  },
  {
    accessorKey: "permissions",
    header: "Permissions",
    cell: ({ row }) => row.original.permissions.join(", "),
  },
];

export const data: Payment[] = [
  {
    id: "728ed52f",
    department: "Marketing",
    path: "/sites/CompanyDocuments",
  },
];
export const dataUser: User[] = [
  {
    username: "john_doe",
    password: "********", // don't store plain passwords in real apps
    department: "HR",
    path: "/sites/CompanyDocuments/HR",
    permissions: ["scan", "upload"],
  },
  {
    username: "jane_smith",
    password: "********",
    department: "ENG",
    path: "/sites/CompanyDocuments/ENG",
    permissions: ["index", "qa"],
  },
  {
    username: "alex_wong",
    password: "********",
    department: "LEGAL",
    path: "/sites/CompanyDocuments/LEGAL",
    permissions: ["scan", "index", "upload"],
  },
];

export const stats = [
  {
    label: "Uploaded Docs",
    value: 1200,
    icon: "📁",
    color: "bg-blue-100 text-blue-700",
    department: "HR",
    userEmail: "alice@company.com",
  },
  {
    label: "Indexed",
    value: 960,
    icon: "🔖",
    color: "bg-purple-100 text-purple-700",
    department: "Finance",
    userEmail: "bob@company.com",
  },
  {
    label: "In QA",
    value: 80,
    icon: "✅",
    color: "bg-yellow-100 text-yellow-700",
    department: "IT",
    userEmail: "charlie@company.com",
  },
  {
    label: "Exported",
    value: 650,
    icon: "📤",
    color: "bg-green-100 text-green-700",
    department: "Operations",
    userEmail: "diana@company.com",
  },
  {
    label: "Failed to Export",
    value: 7850,
    icon: "⭐",
    color: "bg-red-100 text-red-700",
    department: "Sales",
    userEmail: "ethan@company.com",
  },
  {
    label: "Total Pages",
    value: 10740,
    icon: "📊",
    color: "bg-indigo-100 text-indigo-700",
    department: "All Departments",
    userEmail: "",
  },
];

export const usersStats = [
  {
    label: "Active Users",
    value: 350,
    icon: "🟢",
    color: "bg-green-100 text-green-700",
  },
  {
    label: "Inactive Users",
    value: 120,
    icon: "🟡",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    label: "Not Logged-In Users",
    value: 75,
    icon: "🔴",
    color: "bg-red-100 text-red-700",
  },
];
export const departmentsUserColumns: ColumnDef<StatsT>[] = [
  { accessorKey: "userEmail", header: "Email" },
  { accessorKey: "label", header: "Metric" },
  { accessorKey: "value", header: "Value" },
  { accessorKey: "department", header: "Department" },
  { accessorKey: "icon", header: "Icon" },
];
