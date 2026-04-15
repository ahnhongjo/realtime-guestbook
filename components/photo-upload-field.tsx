"use client";

type PhotoUploadFieldProps = {
  file: File | null;
  onFileSelect: (file: File | null) => void;
};

export function PhotoUploadField({
  file,
  onFileSelect,
}: PhotoUploadFieldProps) {
  return (
    <label className="flex cursor-pointer flex-col gap-3 rounded-3xl border border-black/10 bg-white/80 p-5 text-sm text-ink shadow-sm transition hover:bg-white">
      <span className="font-medium">사진 업로드</span>
      <span className="text-black/60">
        JPG, PNG, WEBP 파일을 올려 메모와 함께 남길 수 있어요.
      </span>
      <input
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        type="file"
        onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
      />
      <span className="inline-flex w-fit rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white">
        {file ? `선택됨: ${file.name}` : "파일 선택"}
      </span>
    </label>
  );
}
