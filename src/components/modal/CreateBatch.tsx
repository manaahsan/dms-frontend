"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// ui
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/auth";

// Departments data
const departments = [
  { id: 1, name: "Human Resources", shortCode: "HR" },
  { id: 2, name: "Legal", shortCode: "LEGAL" },
  { id: 3, name: "Finance", shortCode: "FIN" },
  { id: 4, name: "Engineering", shortCode: "ENG" },
];

// Validation schema
const formSchema = z.object({
  department: z.string().min(1, "Select a department"),
  path: z.string().optional(),
});

export default function CreateBatchForm() {
    const {isCreateBatchOpen, setIsCreateBatchOpen, setBatches} = useAuth()
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      department: "",
      path: "",
    },
  });

  // Automatically generate SharePoint path
  useEffect(() => {
    const dept = form.getValues("department");

    if (dept) {
      const sharepointBasePath = "/sites/CompanyDocuments";
      const newPath = `${sharepointBasePath}/${dept}`;
      form.setValue("path", newPath);
    }
  }, [form.watch("department")]);

  const onSubmit = (values: any) => {
    console.log("Form Data:", values);
    setBatches((prev) => [...prev, values]);
    setIsCreateBatchOpen(false);
  };

  return (
    <div className="mt-6">
      <Dialog open={isCreateBatchOpen} onOpenChange={setIsCreateBatchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Department</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Department Select */}
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((department) => (
                            <SelectItem
                              key={department.id}
                              value={department.shortCode}
                            >
                              {department.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Path Field (Read-only) */}
              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl>
                      <Input {...field} readOnly className="bg-gray-100" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#172067] hover:bg-[#172067] transition-colors font-semibold text-white"
              >
                Create Batch
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
