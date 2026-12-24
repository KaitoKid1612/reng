import { Button } from "@/components/ui/button";

interface ClassCodeFormProps {
  inputId: string;
}

/** A class code on its way to /join-class, which shows the class behind it before anyone joins. */
export function ClassCodeForm({ inputId }: ClassCodeFormProps) {
  return (
    <form action="/join-class" className="class-code-form">
      <label htmlFor={inputId}>Mã lớp</label>
      <input
        id={inputId}
        name="code"
        required
        maxLength={12}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="ABCD-EFGH"
      />
      <Button type="submit">Tìm lớp</Button>
    </form>
  );
}
