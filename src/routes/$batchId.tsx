import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$batchId")({
  loader: ({ params }) => {
    throw redirect({
      to: "/_Layout/batches/$batchId/documents",
      params: { batchId: params.batchId },
      replace: true,
    });
  },
  component: () => null,
});
