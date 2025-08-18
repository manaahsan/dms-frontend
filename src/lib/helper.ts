import type { ColumnDef } from "@tanstack/react-table";
import type { Payment } from "./types";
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
