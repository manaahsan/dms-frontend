import React, { useEffect, useState } from "react";
import { UploadCloud, Trash2 } from "lucide-react";
import axios from "axios";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useAuth } from "@/auth";
import { listBatches, createBatch } from "@/apis/batch";
import { http } from "@/apis/http";

const fileIcons: Record<string, string> = {
  "application/pdf": "📕",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📄",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "📊",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📈",
};

type Props = {
  header?: boolean;
  /** If provided, we'll use this batch id. If not, a small batch <select> will appear. */
  batchId?: number;
};

export const FileUploader = ({ header = false, batchId }: Props) => {
  const { files, setFiles, showPreview, setShowPreview } = useAuth();
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [batches, setBatches] = useState<{ id: number; name: string; departmentShortCode: string }[]>([]);
  const [localBatchId, setLocalBatchId] = useState<number | "">("");

  // Load batches for selection only if parent didn't pass a batchId
  useEffect(() => {
    if (typeof batchId === "number") return;
    batchApi
      .listAll()
      .then((list) => setBatches(list.map((b: any) => ({ id: b.id, name: b.name, departmentShortCode: b.departmentShortCode }))))
      .catch(() => {});
  }, [batchId]);

  const activeBatchId =
    typeof batchId === "number" ? batchId : (typeof localBatchId === "number" ? localBatchId : null);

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

  const uploadFiles = async (selectedFiles: File[]) => {
    if (!activeBatchId) {
      // show toast/snackbar: "Please choose a batch first"
      return;
    }
  
    // local previews + optimistic progress
    selectedFiles.forEach((file) => {
      const url = URL.createObjectURL(file);
      setFileUrls((prev) => ({ ...prev, [file.name]: url }));
      setFiles((prev) => [...prev, file]);
      setProgress((p) => ({ ...p, [file.name]: 0 }));
    });
  
    // build one multipart with all files (field name MUST be "files")
    const fd = new FormData();
    selectedFiles.forEach((file) => fd.append("files", file));
  
    try {
      await http.post(`/api/batches/${activeBatchId}/documents/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          // distribute total progress across files for UI feedback
          const total = evt.total ?? selectedFiles.reduce((s, f) => s + f.size, 0);
          const ratio = Math.min(evt.loaded / Math.max(total, 1), 1);
  
          // naive per-file allocation by size
          let loadedLeft = ratio * total;
          const next: Record<string, number> = {};
          for (const f of selectedFiles) {
            const portion = Math.min(loadedLeft, f.size);
            const pct = Math.round((portion / f.size) * 100);
            next[f.name] = Math.max(0, Math.min(100, pct));
            loadedLeft -= portion;
          }
          setProgress((p) => ({ ...p, ...next }));
        },
      });
  
      // ensure 100% for all on success
      selectedFiles.forEach((f) =>
        setProgress((p) => ({ ...p, [f.name]: 100 }))
      );
  
      // TODO: trigger your list refresh / success toast here
    } catch (e) {
      // mark failed
      selectedFiles.forEach((f) =>
        setProgress((p) => ({ ...p, [f.name]: 0 }))
      );
      console.error("Upload failed", e);
      // TODO: show error toast
    }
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

  return (
    <>
      {header ? (
        <div className="">
          <Input type="file" onChange={handleFileSelect} />
        </div>
      ) : (
        <div className="border rounded-lg p-4 bg-white shadow-md">
          <h2 className="text-lg font-semibold mb-2">Upload file</h2>

          {/* Batch selector (only if parent didn't pass batchId) */}
          {typeof batchId !== "number" && (
            <div className="mb-3">
              <label className="block text-sm mb-1">Select Batch</label>
              <select
                className="w-full rounded-lg border px-3 py-2"
                value={localBatchId}
                onChange={(e) => setLocalBatchId(Number(e.target.value))}
              >
                <option value="">— Choose —</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.departmentShortCode} — {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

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
                <Input type="file" className="hidden" multiple onChange={handleFileSelect} />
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
                  <li key={file.name} className="flex items-center justify-between border p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{fileIcons[file.type] || "📁"}</div>
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {file.type.split("/")[1] || "file"} • {(file.size / 1024 / 1024).toFixed(1)}MB
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {progress[file.name] < 100 ? (
                        <div className="w-28 bg-gray-200 h-2 rounded overflow-hidden">
                          <div className="bg-blue-500 h-full" style={{ width: `${progress[file.name]}%` }} />
                        </div>
                      ) : (
                        <button onClick={() => removeFile(file.name)}>
                          <Trash2 className="text-gray-500 hover:text-red-600" size={20} />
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
            <Button disabled={files.length === 0} onClick={handleContinue} className="bg-primary">
              Continue
            </Button>
          </div>

          {showPreview && files.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Suggested Files</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {files.map((file) => {
                  return (
                    <div key={file.name} className="border rounded-lg shadow-sm p-4 bg-white flex flex-col">
                      {/* File type and name */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-red-600">
                          {file.name.endsWith(".pdf")
                            ? "PDF"
                            : file.name.endsWith(".jpg") || file.name.endsWith(".jpeg")
                            ? "JPG"
                            : file.name.endsWith(".png")
                            ? "PNG"
                            : "FILE"}
                        </span>
                        <span className="text-gray-600 text-xs truncate max-w-[150px]">{file.name}</span>
                      </div>

                      {/* File preview */}
                      {file.type.startsWith("image/") ? (
                        <img src={URL.createObjectURL(file)} alt="preview" className="rounded object-cover h-40 w-full mb-3" />
                      ) : file.type === "application/pdf" ? (
                        <iframe src={URL.createObjectURL(file)} title="PDF Preview" className="w-full h-40 mt-4 border rounded"></iframe>
                      ) : (
                        <div className="h-40 flex items-center justify-center border text-gray-400 text-sm mb-3">No preview</div>
                      )}

                      {/* Metadata */}
                      <div className="text-xs text-gray-500">
                        <span>
                          {file.name.endsWith(".pdf") ? "You uploaded" : "You added"} •{" "}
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
