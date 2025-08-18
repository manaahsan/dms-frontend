import { useAuth } from "@/auth";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CheckCircle, XCircle } from "lucide-react";

type Props ={
    previewURL: string;
    currentStatus: string; 
}

export const ApprovedView = ({previewURL, currentStatus}: Props) => {
  const { isApprovedOpen, setIsApprovedOpen } = useAuth();
  return (
    <Sheet open={isApprovedOpen} onOpenChange={setIsApprovedOpen}>
      <SheetContent className="min-w-3xl">
        <SheetHeader>
          <SheetTitle className="mb-8">Quality Check</SheetTitle>
          <div className="space-y-4">
            <iframe
              src={previewURL}
              className="w-full h-96 border rounded"
              title={`PDF Preview`}
            ></iframe>

            <div className="flex gap-4">
              <button
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                // onClick={() => handleApprove(fileId)}
                disabled={currentStatus !== "pending"}
              >
                <CheckCircle size={18} />
                Approve
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                // onClick={() => handleReject(fileId)}
                disabled={currentStatus !== "pending"}
              >
                <XCircle size={18} />
                Reject
              </button>
            </div>
          </div>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
};
