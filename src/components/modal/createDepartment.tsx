import { useAuth } from "@/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const departments = [
  { id: 1, name: "Human Resources", shortCode: "HR" },
  { id: 2, name: "Legal", shortCode: "LEGAL" },
  { id: 3, name: "Finance", shortCode: "FIN" },
  { id: 4, name: "Engineering", shortCode: "ENG" },
  { id: 5, name: "Marketing", shortCode: "MKT" },
  { id: 6, name: "Sales", shortCode: "SALES" },
  { id: 7, name: "Customer Support", shortCode: "CS" },
  { id: 8, name: "IT", shortCode: "IT" },
];

export const CreateDepartment = () => {
  const { isCreatedDepartmentOpen, setIsCreatedDepartmentOpen, setDepartmentList } = useAuth();
  const formSchema = z.object({
    department: z.string().min(1, { message: "Please select a department" }),
  });
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    const selectedDepartment = departments.find(d => d.shortCode === values.department);
    if (selectedDepartment) {
      setDepartmentList((prev) => [...prev, selectedDepartment]);
      setIsCreatedDepartmentOpen(false)
    }
  }
  return (
    <Dialog
      open={isCreatedDepartmentOpen}
      onOpenChange={setIsCreatedDepartmentOpen}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Department</DialogTitle>
          <div className="mt-6">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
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
                          defaultValue={field.value}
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

                <Button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#172067] hover:bg-[#172067] transition-colors font-semibold text-white"
                >
                  Create Department
                </Button>
              </form>
            </Form>
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};
