"use client";

import { Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface ResumeAttemptButtonProps {
  submissionId: string;
}

const RESUME_ERRORS: Record<string, string> = {
  not_found: "Không tìm thấy lượt làm bài này.",
  unauthenticated: "Phiên đăng nhập đã hết. Tải lại trang để đăng nhập rồi làm tiếp.",
};

// Ended meanwhile (the exam's deadline passed, or its class closed it): the page shows how it ended.
const ENDED_CODES = ["past_due", "closed", "submitted"];

/** "Làm tiếp" on a paused exam: the clock starts again from where it stopped. */
export function ResumeAttemptButton({ submissionId }: ResumeAttemptButtonProps) {
  const router = useRouter();
  const [isResuming, setIsResuming] = useState(false);
  const [error, setError] = useState("");

  async function handleResume() {
    setIsResuming(true);
    setError("");
    try {
      const response = await fetch(`/api/submissions/${submissionId}/resume`, { method: "POST" });
      if (response.ok) {
        router.refresh();
        return;
      }
      const data: unknown = await response.json().catch(() => null);
      const code =
        data && typeof data === "object" && "code" in data && typeof data.code === "string"
          ? data.code
          : "";
      if (ENDED_CODES.includes(code)) {
        router.refresh();
        return;
      }
      setError(RESUME_ERRORS[code] ?? "Chưa làm tiếp được. Bạn thử lại nhé.");
    } catch {
      setError("Mất kết nối. Kiểm tra mạng rồi thử lại.");
    }
    setIsResuming(false);
  }

  return (
    <div>
      <Button onClick={handleResume} disabled={isResuming}>
        <Play size={18} aria-hidden="true" />
        {isResuming ? "Đang mở…" : "Làm tiếp"}
      </Button>
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
