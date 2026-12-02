import Link from "next/link";
import { hrefFor } from "@/lib/query";
import type { Query } from "@/lib/types";

export default function Pager({
  q,
  page,
  totalPages,
}: {
  q: Query;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pager">
      {page > 1 ? <Link href={hrefFor(q, page - 1)}>← Prev</Link> : <span className="disabled">← Prev</span>}
      <span>Page {page} of {totalPages}</span>
      {page < totalPages ? <Link href={hrefFor(q, page + 1)}>Next →</Link> : <span className="disabled">Next →</span>}
    </nav>
  );
}
