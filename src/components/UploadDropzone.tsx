"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { useAuth } from "@/hooks/useAuth";
import { ref as storageRef, uploadBytes } from "firebase/storage";
import { storage } from "@/lib/firebase";

export interface UploadedImage {
  cloudinaryPublicId: string;
  cloudinaryUrl: string;
  originalStoragePath: string;
  width: number;
  height: number;
  bytes: number;
  archived: boolean;
}

interface Props {
  max?: number;
  onChange: (images: UploadedImage[]) => void;
}

/** 이미지 1~4장 선택 가능. 첫 장은 메인. */
export function UploadDropzone({ max = 4, onChange }: Props) {
  const { user } = useAuth();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || !user) return;
    if (images.length + files.length > max) {
      toast.error(`최대 ${max}장까지 업로드 가능합니다`);
      return;
    }
    setUploading(true);
    const year = new Date().getFullYear();
    const next: UploadedImage[] = [];
    try {
      for (const file of Array.from(files)) {
        // 1) Cloudinary (감상용)
        const cld = await uploadToCloudinary(file);
        // 2) Firebase Storage (원본 보관)
        const path = `originals/${year}/${user.uid}/${Date.now()}_${file.name}`;
        await uploadBytes(storageRef(storage, path), file);
        next.push({
          cloudinaryPublicId: cld.publicId,
          cloudinaryUrl: cld.secureUrl,
          originalStoragePath: path,
          width: cld.width,
          height: cld.height,
          bytes: cld.bytes,
          archived: false,
        });
      }
      const updated = [...images, ...next];
      setImages(updated);
      onChange(updated);
    } catch (e: any) {
      toast.error(e.message || "업로드 실패");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function remove(idx: number) {
    const updated = images.filter((_, i) => i !== idx);
    setImages(updated);
    onChange(updated);
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {images.map((img, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded-2xl bg-ink-100">
            <img src={img.cloudinaryUrl} alt="" className="h-full w-full object-cover" />
            <button
              onClick={() => remove(i)}
              className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white"
              aria-label="삭제"
            >
              <X size={16} />
            </button>
            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                MAIN
              </span>
            )}
          </div>
        ))}
        {images.length < max && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading || !user}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-300 bg-ink-100/30 text-ink-500 hover:bg-ink-100"
          >
            <ImagePlus size={32} />
            <span className="text-xs font-medium">
              {uploading ? "업로드 중..." : `사진 추가 (${images.length}/${max})`}
            </span>
          </button>
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="mt-2 text-xs text-ink-500">
        첫 번째 사진이 <b>메인 이미지</b>가 되고, 나머지는 연관 이미지로 표시됩니다. (최대 4장)
      </p>
    </div>
  );
}
