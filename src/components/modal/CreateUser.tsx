"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Scan, Upload, Archive, ShieldCheck } from "lucide-react";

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
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/auth";

// Departments data
const departments = [
  { id: 1, name: "Human Resources", shortCode: "HR" },
  { id: 2, name: "Legal", shortCode: "LEGAL" },
  { id: 3, name: "Finance", shortCode: "FIN" },
  { id: 4, name: "Engineering", shortCode: "ENG" },
];

// Permissions list
const permissionsList = [
  { name: "scan", icon: Scan },
  { name: "upload", icon: Upload },
  { name: "index", icon: Archive },
  { name: "qa", icon: ShieldCheck },
];

// Validation schema
const permissionNames = permissionsList.map((p) => p.name) as [
  string,
  ...string[],
];
export const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  department: z.string().min(1, "Select a department"),
  path: z.string().optional(),
  permissions: z
    .array(z.enum(permissionNames))
    .nonempty("Select at least one permission"),
});

export default function CreateUserForm() {
  const { isCreateUserOpen, setIsCreateUserOpen, setUsers } =
    useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
      department: "",
      path: "",
      permissions: [],
    },
  });

  // Auto-generate SharePoint path based on department
  useEffect(() => {
    const dept = form.getValues("department");
    if (dept) {
      const sharepointBasePath = "/sites/CompanyDocuments";
      const newPath = `${sharepointBasePath}/${dept}`;
      form.setValue("path", newPath);
    }
  }, [form.watch("department")]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log("User Data:", values);
    setUsers((prev) => [...prev, values]);
    setIsCreateUserOpen(false);
  };

  return (
    <div className="mt-6">
      <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create User</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Username */}
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter username" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        {...field}
                        placeholder="Enter password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Department */}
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

              {/* Path (Read-only) */}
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

              {/* Permissions */}
              <FormField
                control={form.control}
                name="permissions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Permissions</FormLabel>
                    <div className="grid grid-cols-4 gap-2">
                      {permissionsList.map((permission) => {
                        const isSelected = field.value.includes(
                          permission.name
                        );
                        return (
                          <div
                            key={permission.name}
                            onClick={() => {
                              if (isSelected) {
                                field.onChange(
                                  field.value.filter(
                                    (p) => p !== permission.name
                                  )
                                );
                              } else {
                                field.onChange([
                                  ...field.value,
                                  permission.name,
                                ]);
                              }
                            }}
                            className={`p-4 border shadow rounded-2xl flex flex-col items-center justify-center gap-2 w-full cursor-pointer transition-colors ${
                              isSelected
                                ? "border-[#172067] bg-blue-50"
                                : "border-gray-300 bg-white"
                            }`}
                          >
                            <permission.icon className="w-10 h-10 text-[#172067]" />
                            <span>{permission.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#172067] hover:bg-[#172067] transition-colors font-semibold text-white"
              >
                Create User
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
