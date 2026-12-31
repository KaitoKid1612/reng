import { hskVocabMetadata, HskVocabPage } from "@/components/vocab/hsk-vocab-page";

export const metadata = hskVocabMetadata(1);

export default function Hsk1VocabPage() {
  return <HskVocabPage lesson={1} />;
}
