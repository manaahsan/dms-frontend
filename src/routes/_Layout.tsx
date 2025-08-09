import { Footer } from "@/components/shared/Footer";
import { Header } from "@/components/shared/Header";
import { Sidebar } from "@/components/shared/Sidebar";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/auth";

export const Route = createFileRoute("/_Layout")({
  component: RouteComponent,
});

function RouteComponent() {
  // const { isAuthenticated, refresh } = useAuth();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();
  const { location } = useRouterState();

  const isPublicRoute = location.pathname === "/login" || location.pathname === "/register";

  // useEffect(() => {
  //   (async () => {
  //     if (!isPublicRoute) {
  //       const token = await refresh();
  //       if (!token) {
  //         navigate({ to: "/login" });
  //       }
  //     }
  //     setCheckingAuth(false); // mark that auth check is done
  //   })();
  // }, [location.pathname]);

  // 🚫 Don't render layout until auth check is complete
  // if (checkingAuth) return null;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <Header />
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
