import { useAuth } from "@/auth";
import { useState } from "react";
import { CheckCircle, Eye, XCircle } from "lucide-react";
import clsx from "clsx";
import { ApprovedView } from "./ApprovedView";

export const QualityCheck = () => {
  const { files, setIsApprovedOpen } = useAuth();

  const [status, setStatus] = useState<{
    [key: string]: "approved" | "rejected" | null;
  }>({});
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});

  const handleApprove = (fileId: string) => {
    setStatus((prev) => ({ ...prev, [fileId]: "approved" }));
    // TODO: Send to backend
  };

  const handleReject = (fileId: string) => {
    setStatus((prev) => ({ ...prev, [fileId]: "rejected" }));
    // TODO: Send to backend
  };

  const toggleExpand = (fileId: string) => {
    setIsApprovedOpen(true);
    setExpanded((prev) => ({ ...prev, [fileId]: !prev[fileId] }));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-6">Quality Check</h2>

      {files?.map((file: File | string, index: number) => {
        const fileId = typeof file === "string" ? file : file.name;
        const previewURL =
          typeof file === "string" ? file : URL.createObjectURL(file);
        const currentStatus = status[fileId] ?? "pending";
        const isExpanded = expanded[fileId];

        return (
          <div
            key={fileId}
            className="border rounded-lg shadow-sm p-5 bg-white space-y-4"
          >
            {/* Header Row */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-lg">{fileId}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={clsx(
                    "text-sm px-3 py-1 rounded-full font-medium",
                    currentStatus === "approved" &&
                      "bg-green-100 text-green-700",
                    currentStatus === "rejected" && "bg-red-100 text-red-700",
                    currentStatus === "pending" && "bg-gray-100 text-gray-700"
                  )}
                >
                  {currentStatus.charAt(0).toUpperCase() +
                    currentStatus.slice(1)}
                </span>
                <button
                  onClick={() => toggleExpand(fileId)}
                  className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  <Eye size={16} />
                  View
                </button>
              </div>
            </div>
            <ApprovedView
              previewURL={previewURL}
              currentStatus={currentStatus}
            />
          </div>
        );
      })}
    </div>
  );
};
