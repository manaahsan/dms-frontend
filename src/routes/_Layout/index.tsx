import { createFileRoute } from "@tanstack/react-router";

// route components
import { Dashboard } from "@/routeComponents/Dashboard";

export const Route = createFileRoute("/_Layout/")({
  component: Dashboard,
});
