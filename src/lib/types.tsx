"use client"

import type { ColumnDef } from "@tanstack/react-table"

export type Payment = {
  id: string
  department: string
  path: string
}

export const columns: ColumnDef<Payment>[] = [
  {
    accessorKey: "department",
    header: "Department",
  },
  {
    accessorKey: "path",
    header: "Path",
  },
]
export interface TLoginResponse {
  token: string;
  refreshToken: string;
  username: string;
  roles: string[];
};

export type StatsT = {
  label: string;
  value: number;
  icon: string;
};