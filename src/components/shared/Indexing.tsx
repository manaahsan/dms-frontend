import { useAuth } from '@/auth'


export const Indexing = () => {
  const { files } = useAuth()

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">PDF Previews</h2>
      {files?.map((file: File | string, index: number) => (
        <div key={index} className="w-full border rounded overflow-hidden">
          <iframe
            src={typeof file === 'string' ? file : URL.createObjectURL(file)}
            className="w-full h-96"
            title={`PDF Preview ${index}`}
          ></iframe>
        </div>
      ))}
    </div>
  )
}

