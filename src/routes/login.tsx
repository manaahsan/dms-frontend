// src/routes/login.tsx
import { Button } from "@/components/ui/button";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/auth";

const formSchema = z.object({
  username: z.string().min(2, { message: "Username must be at least 2 characters." }),
  password: z.string().min(2, { message: "Password must be at least 2 characters." }),
});

export const Route = createFileRoute("/login")({
  // If already logged in, skip login page
  beforeLoad: () => {
    const token = localStorage.getItem("access_token"); // ← only this key
    if (token) {
      throw redirect({ to: "/" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { login, setUsers } = useAuth();
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const res = await login(values.username, values.password);
      setUsers(res as any)
      navigate({ to: "/", replace: true });
    } catch (err: any) {
      console.error("Login failed:", err);
      form.setError("username", { message: "Invalid username or password" });
      form.setError("password", { message: "Invalid username or password" });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-black">
      <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl shadow-xl w-full max-w-md text-white">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold">
            Welcome to <span className="text-blue-400">DMS</span>
          </h1>
          <p className="text-sm text-gray-200 mt-2">Secure Document Management</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your username" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Enter your password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full py-2 rounded-lg bg-blue-500 hover:bg-blue-600">
              Sign In
            </Button>
          </form>
        </Form>

        <p className="mt-4 text-sm text-center text-gray-300">
          Don’t have an account?{" "}
          <a href="#" className="text-blue-400 hover:underline">
            Register
          </a>
        </p>
      </div>
    </div>
  );
}
