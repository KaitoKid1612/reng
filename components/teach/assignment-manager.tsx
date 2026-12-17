"use client";

import { Settings2, Trash2 } from "lucide-react";
import { useId, useState, useTransition } from "react";

import { updateAssignmentAction } from "@/app/actions/assignment-management";
import { DateTimeField } from "@/components/teach/date-time-field";
import { useAssignmentAction } from "@/components/teach/use-assignment-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { showToast } from "@/components/ui/toast";
import { reopenWarning } from "@/lib/assignment-management";

import type { FeedbackPolicy } from "@/lib/assignment";
import type { FormEvent } from "react";

export interface ManagedAssignment {
  id: string;
  title: string;
  status: "published" | "closed";
  dueAt: string | null;
  allowLate: boolean;
  feedbackPolicy: FeedbackPolicy;
  submittedCount: number;
  openAttemptCount: number;
}

interface AssignmentFormProps {
  assignment: ManagedAssignment;
  onDone: () => void;
}

function AssignmentEditForm({ assignment, onDone }: AssignmentFormProps) {
  const id = useId();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const needsDue = assignment.feedbackPolicy === "after_due";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const dueAt = String(form.get("dueAt") ?? "");
    setError("");
    startTransition(async () => {
      try {
        const result = await updateAssignmentAction(assignment.id, {
          title: String(form.get("title") ?? ""),
          dueAt: dueAt || null,
          allowLate: form.get("allowLate") === "on",
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        onDone();
        showToast({ message: result.notice ?? "" });
      } catch {
        setError("Chưa gửi được tới máy chủ. Kiểm tra mạng rồi thử lại.");
      }
    });
  }

  return (
    <form className="dialog-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor={`${id}-title`}>Tên bài</label>
        <input
          id={`${id}-title`}
          name="title"
          defaultValue={assignment.title}
          maxLength={160}
          required
        />
      </div>
      <DateTimeField
        id={`${id}-due`}
        name="dueAt"
        label="Hạn nộp"
        initialValue={assignment.dueAt ?? ""}
        isRequired={needsDue}
        hint={
          needsDue
            ? "Học viên thấy kết quả sau giờ này, nên bài cần có hạn."
            : "Để trống nếu không đặt hạn. Dời hạn ra sau thì bài nộp trước hạn mới không còn tính muộn."
        }
      />
      <label className="check-field">
        <input type="checkbox" name="allowLate" defaultChecked={assignment.allowLate} />
        Cho nộp muộn sau hạn
      </label>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Đang lưu…" : "Lưu thay đổi"}
      </Button>
    </form>
  );
}

type Confirming = "close" | "reopen" | "delete";

interface ConfirmCopy {
  text: string;
  confirm: string;
  keep: string;
}

function describeConfirm(step: Confirming, assignment: ManagedAssignment): ConfirmCopy {
  const { submittedCount, openAttemptCount } = assignment;
  if (step === "close") {
    return {
      text:
        openAttemptCount > 0
          ? `${openAttemptCount} học viên đang làm dở sẽ không nộp được. Bạn mở lại được sau này.`
          : "Học viên sẽ không bắt đầu hay nộp thêm được. Bạn mở lại được sau này.",
      confirm: "Xác nhận đóng",
      keep: "Giữ bài mở",
    };
  }
  if (step === "reopen") {
    return {
      text:
        reopenWarning(assignment.dueAt, assignment.allowLate, new Date()) ??
        "Học viên làm và nộp bài được như trước khi đóng.",
      confirm: "Xác nhận mở lại",
      keep: "Để bài đóng",
    };
  }
  return {
    text: `Bài biến mất khỏi lớp, sổ lỗi và bảng điểm${
      submittedCount > 0 ? `, cùng ${submittedCount} bài đã nộp` : ""
    }. Bài nằm trong Thùng rác và khôi phục được đầy đủ.`,
    confirm: "Xác nhận xóa",
    keep: "Giữ lại bài",
  };
}

interface AssignmentManagerProps {
  assignment: ManagedAssignment;
}

/** The row's "Sửa hoặc xóa": name, deadline, closing, reopening and the trash in one dialog. */
export function AssignmentManager({ assignment }: AssignmentManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const { run, error, isPending } = useAssignmentAction(assignment.id, assignment.title);
  const isClosed = assignment.status === "closed";
  const copy = confirming ? describeConfirm(confirming, assignment) : null;

  function close() {
    setIsOpen(false);
    setConfirming(null);
  }

  return (
    <>
      <Button variant="outline" className="button-compact" onClick={() => setIsOpen(true)}>
        <Settings2 size={16} aria-hidden="true" />
        Sửa hoặc xóa<span className="visually-hidden"> {assignment.title}</span>
      </Button>
      {isOpen && (
        <Dialog
          title={confirming === "delete" ? "Xóa bài này?" : "Sửa bài đã giao"}
          onClose={close}
        >
          {confirming && copy ? (
            <div className="dialog-confirm">
              <p className="dialog-subject">{assignment.title}</p>
              <p>{copy.text}</p>
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <div className="button-row">
                <Button
                  autoFocus
                  variant={confirming === "delete" ? "danger" : "default"}
                  disabled={isPending}
                  onClick={() => run(confirming, close)}
                >
                  {copy.confirm}
                </Button>
                <Button variant="ghost" onClick={() => setConfirming(null)}>
                  {copy.keep}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <AssignmentEditForm assignment={assignment} onDone={close} />
              <div className="dialog-footer">
                <Button
                  variant="ghost"
                  onClick={() => setConfirming(isClosed ? "reopen" : "close")}
                >
                  {isClosed ? "Mở lại bài" : "Đóng bài"}
                </Button>
                <Button variant="danger-ghost" onClick={() => setConfirming("delete")}>
                  <Trash2 size={16} aria-hidden="true" />
                  Xóa bài
                </Button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
