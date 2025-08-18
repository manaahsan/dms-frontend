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