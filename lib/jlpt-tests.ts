import n4Test202407 from "@/content/jlpt/tests/n4-2024-07.json";
import n4Test202412 from "@/content/jlpt/tests/n4-2024-12.json";
import n4Test202507 from "@/content/jlpt/tests/n4-2025-07.json";
import n4Test202512 from "@/content/jlpt/tests/n4-2025-12.json";
import n4Test202607 from "@/content/jlpt/tests/n4-2026-07.json";
import n4Test202607Exam from "@/content/jlpt/tests/n4-2026-07-exam.json";
import n4Test2026072 from "@/content/jlpt/tests/n4-2026-07-2.json";
import n5Test202407 from "@/content/jlpt/tests/n5-2024-07.json";

// Whole tests the owner supplied (content/jlpt/tests/), taken whole like an official workbook test
// and printable: the real N4 tests from 07/2024 to 07/2026 (listening cut from their own
// recordings, lib/recorded-audio.ts), then a reference book's practice tests: n4-2026-07
// (Đề 1, written part only) and n4-2026-07-2 (Đề 2, its script read by synthetic voices). The
// real N5 test of 07/2024 (01/12/2026): its written part typed from the scan supplied, its
// listening read by synthetic voices from the script supplied (content/listening/jlpt-n5-2024-07).
export const JLPT_TEST_FILES = [
  n5Test202407,
  n4Test202407,
  n4Test202412,
  n4Test202507,
  n4Test202512,
  n4Test202607Exam,
  n4Test202607,
  n4Test2026072,
] as const;
