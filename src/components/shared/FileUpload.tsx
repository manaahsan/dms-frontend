import React, { useEffect, useState } from "react";
import { UploadCloud, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useAuth } from "@/auth";
const fileIcons: Record<string, string> = {
  "application/pdf": "📕",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "📄",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "📊",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📈",
};
type Props = {
  header?: boolean;
};

export const FileUploader = ({ header = false }: Props) => {
  const { files, setFiles, showPreview, setShowPreview } = useAuth();
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    uploadFiles(droppedFiles);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      uploadFiles(selectedFiles);
    }
  };

  const uploadFiles = (selectedFiles: File[]) => {
    selectedFiles.forEach((file) => {
      const url = URL.createObjectURL(file);
      setFileUrls((prev) => ({ ...prev, [file.name]: url }));
      setFiles((prev) => [...prev, file]);

      let percent = 0;
      const interval = setInterval(() => {
        percent += 10;
        setProgress((prev) => ({ ...prev, [file.name]: percent }));
        if (percent >= 100) clearInterval(interval);
      }, 200);
    });
  };

  const removeFile = (fileName: string) => {
    setFiles((prev) => prev.filter((file) => file.name !== fileName));
    setProgress((prev) => {
      const updated = { ...prev };
      delete updated[fileName];
      return updated;
    });
    setFileUrls((prev) => {
      const updated = { ...prev };
      delete updated[fileName];
      return updated;
    });
  };

  const handleContinue = () => {
    setShowPreview(true);
  };
  console.log(files, 69);
  return (
    <>
      {header ? (
        <div className="">
          <Input type="file" onChange={handleFileSelect} />
        </div>
      ) : (
        <div className="border rounded-lg p-4 bg-white shadow-md">
          <h2 className="text-lg font-semibold mb-2">Upload file</h2>

          {/* Dropzone */}
          <div
            onDrop={handleFileDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center text-gray-500 cursor-pointer"
          >
            <UploadCloud size={40} className="text-blue-500 mb-2" />
            <p>
              Drop your file here, or{" "}
              <label className="text-blue-600 underline cursor-pointer">
                Browse
                <Input
                  type="file"
                  className="hidden"
                  multiple
                  onChange={handleFileSelect}
                />
              </label>
            </p>
            <p className="text-sm text-gray-400 mt-1">Maximum file size 50mb</p>
          </div>

          {/* Uploaded Files */}
          {files.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-2">Uploaded Files</h3>
              <ul className="space-y-3">
                {files.map((file) => (
                  <li
                    key={file.name}
                    className="flex items-center justify-between border p-3 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">
                        {fileIcons[file.type] || "📁"}
                      </div>
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {file.type.split("/")[1] || "file"} •{" "}
                          {(file.size / 1024 / 1024).toFixed(1)}MB
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {progress[file.name] < 100 ? (
                        <div className="w-28 bg-gray-200 h-2 rounded overflow-hidden">
                          <div
                            className="bg-blue-500 h-full"
                            style={{ width: `${progress[file.name]}%` }}
                          />
                        </div>
                      ) : (
                        <button onClick={() => removeFile(file.name)}>
                          <Trash2
                            className="text-gray-500 hover:text-red-600"
                            size={20}
                          />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Continue Button */}
          <div className="mt-6 flex justify-end">
            <Button
              disabled={files.length === 0}
              onClick={handleContinue}
              className="bg-primary"
            >
              Continue
            </Button>
          </div>
          {showPreview && files.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Suggested Files</h3>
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
                          {file.name.endsWith(".pdf")
                            ? "You uploaded"
                            : "You added"}{" "}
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
          )}
        </div>
      )}
    </>
  );
};
