"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, WandSparkles } from "lucide-react";
import { DrawingCanvas } from "@/components/drawing-canvas";
import { PhotoUploadField } from "@/components/photo-upload-field";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_BUCKET } from "@/lib/supabase/shared";
import { AssetType } from "@/lib/types";

type GuestbookEntryFormProps = {
  initialName: string;
  isAuthenticated: boolean;
};

export function GuestbookEntryForm({
  initialName,
  isAuthenticated,
}: GuestbookEntryFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState(initialName);
  const [message, setMessage] = useState("");
  const [assetType, setAssetType] = useState<AssetType>("photo");
  const [file, setFile] = useState<File | null>(null);
  const [drawingBlob, setDrawingBlob] = useState<Blob | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadAsset = async (userId: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }

    const extension = assetType === "photo" ? file?.name.split(".").pop() || "jpg" : "png";
    const path = `users/${userId}/${crypto.randomUUID()}.${extension}`;
    const source = assetType === "photo" ? file : drawingBlob;

    if (!source) {
      throw new Error("Asset is missing.");
    }

    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(path, source, {
        contentType: assetType === "photo" ? file?.type : "image/png",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);

    return {
      assetUrl: publicUrl,
      path,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setFeedback("`.env.local`에 Supabase 환경 변수를 먼저 설정해 주세요.");
      return;
    }

    if (!isAuthenticated) {
      setFeedback("카드를 남기려면 먼저 로그인해 주세요.");
      return;
    }

    if (!name.trim() || !message.trim()) {
      setFeedback("이름과 메시지를 모두 입력해 주세요.");
      return;
    }

    if (assetType === "photo" && !file) {
      setFeedback("업로드할 사진을 선택해 주세요.");
      return;
    }

    if (assetType === "drawing" && !drawingBlob) {
      setFeedback("캔버스에 그림을 그려 주세요.");
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Authentication is required.");
      }

      const { assetUrl, path } = await uploadAsset(user.id);
      const { data, error } = await supabase
        .from("guestbook_entries")
        .insert({
          user_id: user.id,
          name: name.trim(),
          message: message.trim(),
          asset_type: assetType,
          asset_url: assetUrl,
          storage_path: path,
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      router.push(data?.id ? `/guestbook/${data.id}` : "/guestbook");
      router.refresh();
    } catch (error) {
      console.error(error);
      setFeedback("저장에 실패했어요. 버킷/테이블/RLS 설정을 확인해 주세요.");
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
  };

  return (
    <form
      className="rounded-[40px] border border-black/10 bg-paper/95 p-6 shadow-note md:p-8"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-black/45">
              Leave Something Warm
            </p>
            <h2 className="mt-3 font-display text-3xl text-ink">
              사진이나 드로잉으로 방명록을 남겨보세요
            </h2>
          </div>
          <div className="space-y-4">
            <input
              className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
              disabled={!isAuthenticated}
              placeholder="이름 또는 닉네임"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <textarea
              className="min-h-[160px] w-full rounded-3xl border border-black/10 bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition focus:border-ink"
              disabled={!isAuthenticated}
              placeholder="짧은 인사, 응원, 전시 감상처럼 자유롭게 적어주세요"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          {!isAuthenticated ? (
            <div className="rounded-3xl border border-amber-900/10 bg-[#fff3d8] px-4 py-4 text-sm leading-7 text-[#6d5327]">
              새 카드를 남기려면 먼저 로그인해 주세요.
              {" "}
              <Link className="font-semibold underline underline-offset-4" href="/auth">
                인증 페이지로 이동
              </Link>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
                assetType === "photo"
                  ? "bg-ink text-white"
                  : "bg-white text-ink"
              }`}
              disabled={!isAuthenticated}
              type="button"
              onClick={() => setAssetType("photo")}
            >
              <Upload className="h-4 w-4" />
              사진 업로드
            </button>
            <button
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
                assetType === "drawing"
                  ? "bg-ink text-white"
                  : "bg-white text-ink"
              }`}
              disabled={!isAuthenticated}
              type="button"
              onClick={() => setAssetType("drawing")}
            >
              <WandSparkles className="h-4 w-4" />
              직접 그리기
            </button>
          </div>
          <button
            className="w-full rounded-full bg-ink px-5 py-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink/45"
            disabled={isSubmitting || !isAuthenticated}
            type="submit"
          >
            {isSubmitting ? "저장 중..." : "방명록 카드 만들기"}
          </button>
          {feedback ? <p className="text-sm text-red-700">{feedback}</p> : null}
        </div>
        <div>
          {isAuthenticated ? (
            assetType === "photo" ? (
              <PhotoUploadField file={file} onFileSelect={setFile} />
            ) : (
              <DrawingCanvas onExportReady={setDrawingBlob} />
            )
          ) : (
            <div className="flex h-full min-h-[360px] items-center justify-center rounded-[36px] border border-dashed border-black/15 bg-white/60 p-8 text-center text-sm leading-7 text-black/60">
              로그인하면 사진 업로드와 드로잉 캔버스를 사용할 수 있어요.
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
