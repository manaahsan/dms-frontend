import { createFileRoute, Router, useParams } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUploader } from "@/components/shared/FileUpload";
import { useAuth } from "@/auth";
import { DocumentList } from "@/components/shared/DocumentList";
import { Indexing } from "@/components/shared/Indexing";
import { QualityCheck } from "@/components/shared/QualityCheck";

export const Route = createFileRoute("/_Layout/document/$documentId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { documentId } = useParams({ from: Route.id });
  const { showPreview, setShowPreview } = useAuth();
  return (
    <div className="p-4 space-y-4">
      <Tabs defaultValue={"upload"} className="w-full">
        <div className="flex justify-between items-center mb-4">
          <button className="bg-[#172067] p-1.5 rounded-full">
            <ChevronLeft size={20} className="text-white"  onClick={Router}/>
          </button>

          <TabsList>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="indexing">Indexing</TabsTrigger>
            <TabsTrigger value="qa">Quality Check</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="upload">
          {!showPreview ? <FileUploader /> : <DocumentList />}
        </TabsContent>

        <TabsContent value="indexing">
          <Indexing />
        </TabsContent>
        <TabsContent value="qa">
          <QualityCheck />
        </TabsContent>
      </Tabs>
    </div>
  );
}
