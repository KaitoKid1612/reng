import Link from "next/link";

import { ClassNameBlock } from "@/components/ui/class-name-block";
import { formatJoinCode } from "@/lib/join-code";
import { teachingLanguageLabel } from "@/lib/teaching-language";

import type { ReactNode } from "react";
import type { listTeacherClasses } from "@/lib/server/classes";

interface TeacherClassRowProps {
  item: Awaited<ReturnType<typeof listTeacherClasses>>[number];
  // More about the class under its name, e.g. the next session.
  children?: ReactNode;
}

/** One class in the teacher's lists, the same on Giảng dạy and on Lớp học. */
export function TeacherClassRow({ item, children }: TeacherClassRowProps) {
  const details = [teachingLanguageLabel(item.language_tag)];
  if (!item.self_study) {
    details.push(item.join_enabled ? `Mã ${formatJoinCode(item.join_code)}` : "Ngừng nhận");
  }
  if (!item.active) {
    details.push("Đã lưu trữ");
  }
  return (
    <>
      <ClassNameBlock name={item.name}>
        <h3>
          <Link href={`/teach/classes/${item.id}`}>{item.name}</Link>
        </h3>
        <p className="item-meta">{details.join(" · ")}</p>
        {children}
      </ClassNameBlock>
      <span className="item-count">
        {item.self_study ? "Lớp tự học của bạn" : `${item.memberCount} học viên`}
      </span>
    </>
  );
}
