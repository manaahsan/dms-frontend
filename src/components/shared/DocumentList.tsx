import { useAuth } from "@/auth";
import { FileUploader } from "./FileUpload";

export const DocumentList = () => {
  const {  files } = useAuth();
  return (
     (
      <div className="mt-8">
        <div className="flex justify-between">
          <h3 className="text-lg font-semibold mb-4">Suggested Files</h3>
          <div className="">
         <FileUploader header={true} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file) => {
            return (
              <div
                key={file.name}
                className="border rounded-lg shadow-sm p-4 bg-white flex flex-col"
              >
                {/* File type and name */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-red-600">
                    {file.name.endsWith(".pdf")
                      ? "PDF"
                      : file.name.endsWith(".jpg") ||
                          file.name.endsWith(".jpeg")
                        ? "JPG"
                        : file.name.endsWith(".png")
                          ? "PNG"
                          : "FILE"}
                  </span>
                  <span className="text-gray-600 text-xs truncate max-w-[150px]">
                    {file.name}
                  </span>
                </div>

                {/* File preview */}
                {file.type.startsWith("image/") ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="rounded object-cover h-40 w-full mb-3"
                  />
                ) : file.type === "application/pdf" ? (
                  <iframe
                    src={URL.createObjectURL(file)}
                    title="PDF Preview"
                    className="w-full h-40 mt-4 border rounded"
                  ></iframe>
                ) : (
                  <div className="h-40 flex items-center justify-center border text-gray-400 text-sm mb-3">
                    No preview
                  </div>
                )}

                {/* Metadata */}
                <div className="text-xs text-gray-500">
                  <span>
                    {file.name.endsWith(".pdf") ? "You uploaded" : "You added"}{" "}
                    •{" "}
                    {new Date().toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )
  );
};
