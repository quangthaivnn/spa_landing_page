import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Upload, Search, X, Trash2 } from 'lucide-react';
import { uploadImage, deleteImage } from '../../services/imageUpload';
import { uploadVideo, isCloudflareStream } from '../../services/videoStream';
import { useProcessing } from '../../context/ProcessingContext';

interface MediaPreviewProps {
  url: string;
  onRemove?: () => void;
  className?: string;
  text?: string;
}

export function MediaPreview({ url, onRemove, className = "h-48 border-8 border-slate-50 rounded-[2rem]", text = "Xem trước" }: MediaPreviewProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  if (!url) return null;
  
  const isVideo = url.match(/\.(mp4|webm|ogg|mov)$/i);

  const renderMedia = (isFull: boolean) => {
    if (isCloudflareStream(url)) {
      return (
        <iframe
          src={url}
          style={{ border: 'none' }}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
          className={`w-full h-full ${isFull ? 'max-w-full max-h-full rounded-xl shadow-2xl' : 'object-cover cursor-pointer transition-transform duration-700 group-hover:scale-110'}`}
          onClick={(e) => { if (!isFull) setIsFullscreen(true); else e.stopPropagation(); }}
        />
      );
    }
    if (isVideo) {
      return (
        <video 
          src={url} 
          controls={isFull} 
          autoPlay={!isFull} 
          muted={!isFull} 
          loop={!isFull}
          className={`w-full h-full ${isFull ? 'max-w-full max-h-full object-contain rounded-xl shadow-2xl' : 'object-cover cursor-pointer transition-transform duration-700 group-hover:scale-110'}`}
          onClick={(e) => { if (!isFull) setIsFullscreen(true); else e.stopPropagation(); }}
        />
      );
    }
    return (
      <img 
        src={url} 
        alt="Preview" 
        className={`w-full h-full ${isFull ? 'max-w-full max-h-full object-contain rounded-xl shadow-2xl' : 'object-cover cursor-pointer transition-transform duration-700 group-hover:scale-110'}`} 
        onClick={(e) => { if (!isFull) setIsFullscreen(true); else e.stopPropagation(); }} 
      />
    );
  };

  return (
    <>
      <div className={`relative overflow-hidden shadow-inner group ${className}`}>
        {renderMedia(false)}
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none transition-all">
          <span className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest opacity-90 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Search size={14} /> {text}
          </span>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className="absolute top-4 right-4 p-2 bg-red-500/90 text-white rounded-xl opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all shadow-lg hover:scale-105 active:scale-95" title="Xóa">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {isFullscreen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8" onClick={() => setIsFullscreen(false)}>
          <button type="button" className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors" onClick={() => setIsFullscreen(false)}>
            <X size={24} />
          </button>
          {renderMedia(true)}
        </div>,
        document.body
      )}
    </>
  );
}

interface MediaUploadFieldProps {
  value: string;
  onChange: (newUrl: string) => void;
  folder: string;
  label?: React.ReactNode;
  placeholder?: string;
  successMsg?: string;
  processingMsg?: string;
  showNotice: (title: string, message: string, type: 'success' | 'error') => void;
  previewClassName?: string;
  previewText?: string;
  previewPosition?: 'side' | 'bottom';
  className?: string;
  labelClassName?: string;
  setConfirm: any;
}

export function MediaUploadField({
  value,
  onChange,
  folder,
  label = "File (URL hoặc Upload)",
  placeholder = "URL file...",
  successMsg = "Đã tải file lên thành công!",
  processingMsg = "Đang tải file...",
  showNotice,
  previewClassName = "w-24 h-24 rounded-2xl border-4 border-slate-50 mt-6 shrink-0",
  previewText = "Xem",
  previewPosition = 'side',
  className = "space-y-2",
  labelClassName = "text-[10px] font-black text-slate-400 uppercase tracking-widest block",
  setConfirm
}: MediaUploadFieldProps) {
  const { withProcessing } = useProcessing();

  const handleUpload = (file: File | undefined | null) => {
    if (!file) return;
    
    withProcessing(async () => {
      try {
        const oldUrl = value;
        let newUrl = '';
        
        if (file.type.startsWith('video/')) {
           const result = await uploadVideo(file, folder);
           newUrl = result.url;
        } else {
           newUrl = await uploadImage(file, folder);
        }
        
        onChange(newUrl);
        
        if (oldUrl && oldUrl !== newUrl) {
          await deleteImage(oldUrl).catch(err => {
            console.error('Lỗi khi xóa file cũ:', err);
            showNotice('Cảnh báo', 'Đã tải file mới nhưng không thể tự động xóa file cũ trên R2. Hãy xóa thủ công.', 'error');
          });
        }
        
        showNotice('Thành công', successMsg, 'success');
      } catch (err: any) {
        showNotice('Lỗi', err.message || 'Không thể tải file.', 'error');
      }
    }, processingMsg);
  };

  return (
    <div className={className}>
      <label className={labelClassName}>{label}</label>
      <div className={previewPosition === 'side' ? "flex gap-4 items-start" : "space-y-6"}>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input 
              value={value || ''} 
              onChange={e => onChange(e.target.value)} 
              className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-mono text-xs" 
              placeholder={placeholder} 
            />
            <label className="cursor-pointer bg-white border border-slate-200 p-4 rounded-2xl text-slate-500 hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center">
              <Upload size={20} />
              <input type="file" className="hidden" accept="image/*,video/*" onChange={e => handleUpload(e.target.files?.[0])} />
            </label>
          </div>
        </div>
        {value && (
          <MediaPreview
            url={value}
            onRemove={() => {
              setConfirm({
                open: true,
                title: 'Xác nhận xóa file',
                message: 'CẢNH BÁO: Hành động này sẽ xóa file vĩnh viễn khỏi Cloudflare R2 ngay lập tức! Bạn có chắc chắn muốn xóa?',
                onConfirm: async () => {
                  const urlToDelete = value;
                  onChange('');
                  setConfirm((prev: any) => ({ ...prev, open: false }));
                  try {
                    await deleteImage(urlToDelete);
                    showNotice('Thành công', 'Đã xóa file vĩnh viễn khỏi hệ thống!', 'success');
                  } catch (err: any) {
                    showNotice('Lỗi', 'Không thể xóa file trên R2: ' + err.message, 'error');
                  }
                }
              });
            }}
            className={previewClassName}
            text={previewText}
          />
        )}
      </div>
    </div>
  );
}
