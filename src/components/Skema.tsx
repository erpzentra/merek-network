import { teksSkema } from "@/lib/skema";

export default function Skema({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: teksSkema(data) }} />;
}
