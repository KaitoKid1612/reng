"use client";

import { useActionState } from "react";
import { UserRound } from "lucide-react";

import { createClassAction, updateClassAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";
import { FormSection } from "@/components/ui/form-section";
import { IconChip } from "@/components/ui/icon-chip";
import { submitKeepingFields } from "@/components/ui/submit-keeping-fields";

interface ClassSettingsFormProps {
  classRow?: {
    id: string;
    name: string;
    pass_score: number;
    active: boolean;
    capacity: number | null;
    meeting_url: string | null;
    language_tag: string;
    revision: number;
    self_study: boolean;
  };
}

export function ClassSettingsForm({ classRow }: ClassSettingsFormProps) {
  const [state, action, isPending] = useActionState(
    classRow ? updateClassAction : createClassAction,
    {},
  );
  const typed = state.values;
  return (
    // Submitted through a transition, so the fields (the checkboxes too) keep what was typed
    // when the server refuses it. The action takes a submit sent before the page's scripts run,
    // which the browser would otherwise turn into a reload that loses the fields.
    <form action={action} onSubmit={submitKeepingFields(action)} className="form-card">
      {classRow && (
        <>
          <input type="hidden" name="classId" value={classRow.id} />
          <input type="hidden" name="revision" value={classRow.revision} />
        </>
      )}
      <FormSection title="Lớp học" hint="Tên và môn học viên sẽ thấy.">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="class-name">Tên lớp</label>
            <input
              id="class-name"
              name="name"
              required
              maxLength={120}
              defaultValue={typed?.name ?? classRow?.name}
              placeholder="Ví dụ: Lớp sơ cấp – tối thứ Ba"
            />
          </div>
          <div className="field">
            <label htmlFor="class-language">Môn học</label>
            <select
              key={classRow?.language_tag ?? "new"}
              id="class-language"
              name="languageTag"
              defaultValue={typed?.languageTag ?? classRow?.language_tag ?? "ja-JP"}
            >
              <option value="ja-JP">Tiếng Nhật</option>
              <option value="zh-Hans">Tiếng Trung giản thể</option>
              <option value="zh-Hant">Tiếng Trung phồn thể</option>
            </select>
          </div>
        </div>
        {!classRow && (
          <label className="option-card field">
            <IconChip icon={UserRound} tint="leaf" />
            <span>
              <strong>Lớp tự học của tôi: chỉ mình tôi là học viên</strong>
              <span className="small muted">
                Khi bạn vừa dạy vừa tự ôn. Bài giao đến chính bạn ở mục Lớp đang học; lớp không có
                mã mời.
              </span>
            </span>
            <input type="checkbox" name="selfStudy" />
          </label>
        )}
      </FormSection>
      <FormSection title="Buổi học online" hint="Chỉ học viên trong lớp thấy link.">
        <div className="field">
          <label htmlFor="class-meeting">Link Google Meet</label>
          <input
            id="class-meeting"
            name="meetingUrl"
            // Text, not url: a link pasted without https:// is completed on the server, where the
            // browser's own check would refuse it with an English message.
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            defaultValue={typed?.meetingUrl ?? classRow?.meeting_url ?? ""}
            placeholder="https://meet.google.com/abc-defg-hij"
          />
        </div>
      </FormSection>
      <FormSection title="Quy định" hint="Đổi lại được bất cứ lúc nào.">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="pass-score">Điểm đạt của lớp (%)</label>
            <input
              id="pass-score"
              name="passScore"
              type="number"
              min={0}
              max={100}
              required
              defaultValue={typed?.passScore ?? classRow?.pass_score ?? 70}
              aria-describedby="pass-score-hint"
            />
            <p id="pass-score-hint" className="small muted">
              Bài giao mới đạt khi điểm từ mức này trở lên; sửa riêng được ở từng bài giao.
            </p>
          </div>
          {classRow?.self_study ? (
            <input type="hidden" name="capacity" value="1" />
          ) : (
            <div className="field">
              <label htmlFor="class-capacity">Số học viên tối đa</label>
              <input
                id="class-capacity"
                name="capacity"
                type="number"
                min={1}
                max={1000}
                defaultValue={typed?.capacity ?? classRow?.capacity ?? ""}
              />
              <p className="small muted">
                Để trống nếu chưa giới hạn số chỗ.
                {classRow ? "" : " Lớp tự học luôn có một chỗ cho chính bạn."}
              </p>
            </div>
          )}
        </div>
      </FormSection>
      {classRow && (
        <label className="choice-label">
          <input type="checkbox" name="active" defaultChecked={classRow.active} />
          Lớp đang hoạt động (bỏ chọn để lưu trữ: học viên không vào lớp mới được và không bắt đầu
          bài mới)
        </label>
      )}
      <ActionFeedback state={state} />
      <Button type="submit" disabled={isPending}>
        {classRow ? "Lưu cài đặt" : "Tạo lớp"}
      </Button>
    </form>
  );
}
