import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (base64: string, mimeType: string) => void;
  accept?: string;
  label?: string;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileSelect, 
  accept = "image/*", 
  label = "Upload Image",
  className
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        onFileSelect(base64, file.type);
        // Reset input so same file can be selected again if needed
        if (inputRef.current) inputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
      }}
      className={className || "border-2 border-dashed border-zinc-700 hover:border-blue-500 hover:bg-zinc-800/50 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all h-64 group"}
    >
      <input 
        type="file" 
        ref={inputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept={accept} 
      />
      {!className && (
        <>
            <div className="w-12 h-12 rounded-full bg-zinc-800 group-hover:bg-blue-500/20 flex items-center justify-center mb-4 transition-colors">
                <Upload className="text-zinc-400 group-hover:text-blue-400" size={24} />
            </div>
            <span className="text-zinc-300 font-medium">{label}</span>
            <span className="text-zinc-500 text-sm mt-1">Click to browse files</span>
        </>
      )}
      {/* If className is provided, we assume the parent handles the visual content, this just acts as the click trigger area mostly, 
          but usually we want the parent to wrap this component or use the ref directly. 
          For simplicity in EditImage grid, we just render this as an invisible overlay or styled box.
      */}
      {className && <div className="absolute inset-0" />} 
    </div>
  );
};