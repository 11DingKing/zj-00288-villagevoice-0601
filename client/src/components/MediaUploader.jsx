import { useState, useRef } from "react";
import { publicApi } from "../utils/api.js";

function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function getFileIcon(type) {
  if (type === "image") {
    return (
      <svg
        className="w-5 h-5 text-brown-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    );
  }
  if (type === "audio") {
    return (
      <svg
        className="w-5 h-5 text-sage-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
        />
      </svg>
    );
  }
  if (type === "video") {
    return (
      <svg
        className="w-5 h-5 text-terracotta-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
        />
      </svg>
    );
  }
  return (
    <svg
      className="w-5 h-5 text-gray-500"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}

export default function MediaUploader({
  media = [],
  onMediaChange,
  uploadFn,
  showSelection = false,
  selected = [],
  onSelectionChange,
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const imgInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    setUploadProgress(0);

    try {
      const apiFn = uploadFn || publicApi.uploadMedia;
      const res = await apiFn(Array.from(files), (p) => setUploadProgress(p));
      const newMedia = res.data.media || [];
      if (onMediaChange) {
        const updated = [...media, ...newMedia];
        onMediaChange(updated);
      }
      if (showSelection && onSelectionChange) {
        const newSelected = [...selected, ...newMedia.map((m) => m.id)];
        onSelectionChange(newSelected);
      }
    } catch (err) {
      setError(err.response?.data?.error || "上传失败，请重试");
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (imgInputRef.current) imgInputRef.current.value = "";
      if (audioInputRef.current) audioInputRef.current.value = "";
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleRemove = (mediaId) => {
    if (!confirm("确定要删除这个素材吗？")) return;
    const updated = media.filter((m) => m.id !== mediaId);
    if (onMediaChange) onMediaChange(updated);
    if (showSelection && onSelectionChange) {
      onSelectionChange(selected.filter((id) => id !== mediaId));
    }
  };

  const toggleSelected = (mediaId) => {
    if (!onSelectionChange) return;
    if (selected.includes(mediaId)) {
      onSelectionChange(selected.filter((id) => id !== mediaId));
    } else {
      onSelectionChange([...selected, mediaId]);
    }
  };

  const renderMediaItem = (item) => (
    <div
      key={item.id}
      className={`relative group border rounded-lg overflow-hidden bg-paper transition-all ${
        showSelection
          ? selected.includes(item.id)
            ? "border-sage-500 ring-2 ring-sage-300"
            : "border-paper-dark/30 hover:border-brown-400"
          : "border-paper-dark/30"
      }`}
    >
      {showSelection && (
        <button
          type="button"
          onClick={() => toggleSelected(item.id)}
          className={`absolute top-2 left-2 z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            selected.includes(item.id)
              ? "bg-sage-600 border-sage-600 text-white"
              : "bg-white/80 border-gray-300 hover:border-sage-500"
          }`}
        >
          {selected.includes(item.id) && (
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>
      )}
      <button
        type="button"
        onClick={() => handleRemove(item.id)}
        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/80 text-red-500 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-sm"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
      <div className="h-36 bg-paper-dark/20 flex items-center justify-center overflow-hidden">
        {item.type === "image" ? (
          <img
            src={`http://localhost:3002${item.url}`}
            alt={item.original_name || ""}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
        ) : null}
        {item.type === "image" ? (
          <div className="absolute inset-0 hidden items-center justify-center bg-paper-dark/20">
            {getFileIcon(item.type)}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {getFileIcon(item.type)}
            <a
              href={`http://localhost:3002${item.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-brown-700 hover:text-brown-900 underline"
              onClick={(e) => e.stopPropagation()}
            >
              预览
            </a>
          </div>
        )}
      </div>
      <div className="p-2 border-t border-paper-dark/20">
        <p
          className="text-xs text-ink truncate"
          title={item.original_name || item.filename}
        >
          {item.original_name || item.filename}
        </p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-ink-light/70">
            {item.type === "image"
              ? "图片"
              : item.type === "audio"
                ? "音频"
                : "视频"}
          </span>
          <span className="text-[10px] text-ink-light/70">
            {formatFileSize(item.size)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
        <button
          type="button"
          onClick={() => imgInputRef.current?.click()}
          className="h-36 border-2 border-dashed border-paper-dark/40 rounded-lg flex flex-col items-center justify-center gap-2 text-ink-light hover:border-brown-500 hover:bg-brown-50 transition-all"
        >
          <svg
            className="w-8 h-8 text-brown-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="text-sm font-medium">上传老照片</span>
        </button>
        <button
          type="button"
          onClick={() => audioInputRef.current?.click()}
          className="h-36 border-2 border-dashed border-paper-dark/40 rounded-lg flex flex-col items-center justify-center gap-2 text-ink-light hover:border-sage-500 hover:bg-sage-50 transition-all"
        >
          <svg
            className="w-8 h-8 text-sage-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
            />
          </svg>
          <span className="text-sm font-medium">上传讲述录音</span>
        </button>
        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className="h-36 border-2 border-dashed border-paper-dark/40 rounded-lg flex flex-col items-center justify-center gap-2 text-ink-light hover:border-terracotta-500 hover:bg-terracotta-50 transition-all"
        >
          <svg
            className="w-8 h-8 text-terracotta-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span className="text-sm font-medium">上传视频</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="h-36 border-2 border-dashed border-paper-dark/40 rounded-lg flex flex-col items-center justify-center gap-2 text-ink-light hover:border-gray-500 hover:bg-gray-50 transition-all"
        >
          <svg
            className="w-8 h-8 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <span className="text-sm font-medium">上传其他文件</span>
        </button>
        {media.map(renderMediaItem)}
      </div>

      {uploading && (
        <div className="mb-4 bg-paper border border-brown-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-sm text-brown-800 mb-2">
            <span>正在上传素材...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-2 bg-paper-dark/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-brown-600 transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,audio/*,video/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={imgInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={audioInputRef}
        type="file"
        multiple
        accept="audio/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={videoInputRef}
        type="file"
        multiple
        accept="video/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
