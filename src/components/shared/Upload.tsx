import { useState } from "react";

export function UploadTab() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      const url = URL.createObjectURL(uploadedFile);
      setPreviewUrl(url);
    }
  };

  return (
      <div className="p-4 border rounded-lg shadow-sm bg-white">
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Upload your document:
        </label>
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleFileChange}
          className="mb-4"
        />

        {previewUrl && (
          <div className="mt-4">
            <p className="text-sm font-semibold">Preview:</p>
            {file?.type === "application/pdf" ? (
              <iframe
                src={previewUrl}
                className="w-full h-96 border"
                title="PDF Preview"
              ></iframe>
            ) : (
              <img
                src={previewUrl}
                alt="Uploaded Preview"
                className="max-w-full max-h-96 rounded border"
              />
            )}
          </div>
        )}
      </div>
  );
}
