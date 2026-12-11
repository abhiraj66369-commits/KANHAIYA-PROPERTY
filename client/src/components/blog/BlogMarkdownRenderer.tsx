import { useState, type ReactNode } from "react";
import { CheckCircle2, ChevronDown, Info } from "lucide-react";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  const clean = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
  return clean || "section";
}

export function extractBlogHeadings(markdown: string): TocHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: TocHeading[] = [];
  const used = new Map<string, number>();

  for (const raw of lines) {
    const line = raw.trim();
    const h2 = line.match(/^##\s+(.+)$/);
    const h3 = line.match(/^###\s+(.+)$/);
    if (h2 || h3) {
      const text = (h2?.[1] ?? h3?.[1] ?? "").trim();
      const base = slugifyHeading(text);
      const count = used.get(base) ?? 0;
      used.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count}`;
      headings.push({
        id,
        text,
        level: h2 ? 2 : 3,
      });
    }
  }
  return headings;
}

function renderInline(text: string): ReactNode[] {
  // Parse [label](url), **bold**, *italic* cleanly without dangerouslySetInnerHTML
  const tokens: ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    if (match[2] && match[3]) {
      tokens.push(
        <a
          key={`link-${keyIdx++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#155EEF] underline decoration-blue-300 underline-offset-2 hover:text-[#0B2545]"
        >
          {match[2]}
        </a>,
      );
    } else if (match[4]) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-[#0F172A]">
          {match[4]}
        </strong>,
      );
    } else if (match[5]) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic text-[#475569]">
          {match[5]}
        </em>,
      );
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

interface FaqItem {
  question: string;
  answer: string;
}

function FaqAccordionBlock({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="my-5 space-y-2.5">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left font-semibold text-sm sm:text-[15px] text-[#0B2545] hover:bg-white transition-colors cursor-pointer"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 text-[#155EEF] shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#E2E8F0] bg-white px-4 py-3.5 text-sm leading-relaxed text-[#334155]">
                {renderInline(item.answer)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function BlogMarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];
  const usedIds = new Map<string, number>();

  const nextHeadingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    // Detect H2 headings
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const headingText = h2[1].trim();
      const id = nextHeadingId(headingText);
      const isFaqHeading =
        /frequently asked questions|\bfaq\b|अक्सर पूछे जाने वाले प्रश्न/i.test(headingText);

      elements.push(
        <h2
          key={`h2-${blockKey++}`}
          id={id}
          className="mt-8 mb-3 scroll-mt-24 text-xl sm:text-2xl font-bold text-[#0B2545] tracking-tight border-b border-[#E2E8F0] pb-2"
        >
          {headingText}
        </h2>,
      );
      i++;

      // If this section is FAQs, parse consecutive Q&A pairs into accessible Accordion
      if (isFaqHeading) {
        const faqItems: FaqItem[] = [];
        while (i < lines.length && !lines[i].trim().startsWith("## ")) {
          const cur = lines[i].trim();
          const qMatch = cur.match(/^\*\*((?:Q|प्र\.?)?\s*\d+[\.:]?\s*.+?)\*\*(.*)$/i);
          if (qMatch) {
            const qText = qMatch[1].trim();
            const ansLines: string[] = [];
            if (qMatch[2].trim()) ansLines.push(qMatch[2].trim());
            i++;
            while (
              i < lines.length &&
              !lines[i].trim().startsWith("## ") &&
              !/^\*\*(?:Q|प्र\.?)?\s*\d+[\.:]?\s*.+?\*\*/i.test(lines[i].trim())
            ) {
              const t = lines[i].trim();
              if (t) ansLines.push(t);
              i++;
            }
            faqItems.push({ question: qText, answer: ansLines.join(" ") });
          } else {
            break;
          }
        }
        if (faqItems.length > 0) {
          elements.push(<FaqAccordionBlock key={`faq-${blockKey++}`} items={faqItems} />);
          continue;
        }
      }
      continue;
    }

    // Detect H3 headings
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const headingText = h3[1].trim();
      const id = nextHeadingId(headingText);
      elements.push(
        <h3
          key={`h3-${blockKey++}`}
          id={id}
          className="mt-6 mb-2 scroll-mt-24 text-base sm:text-lg font-bold text-[#0F172A]"
        >
          {headingText}
        </h3>,
      );
      i++;
      continue;
    }

    // Blockquote / Key Takeaways callout
    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      elements.push(
        <div
          key={`bq-${blockKey++}`}
          className="my-5 rounded-xl border-l-4 border-[#155EEF] bg-blue-50/60 p-4 sm:p-5 text-sm text-[#0F172A] space-y-2"
        >
          {quoteLines.map((ql, idx) => {
            const bullet = ql.match(/^[-•*]\s+(.+)$/);
            if (bullet) {
              return (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#155EEF] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{renderInline(bullet[1])}</span>
                </div>
              );
            }
            return (
              <div key={idx} className="flex items-start gap-2 font-medium text-[#0B2545]">
                {idx === 0 && <Info className="h-4 w-4 text-[#155EEF] shrink-0 mt-0.5" />}
                <span>{renderInline(ql)}</span>
              </div>
            );
          })}
        </div>,
      );
      continue;
    }

    // Markdown Table
    if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const rowRaw = lines[i].trim();
        if (!/^\|[\s:-]+\|/.test(rowRaw)) {
          const cells = rowRaw
            .slice(1, rowRaw.endsWith("|") ? -1 : undefined)
            .split("|")
            .map((c) => c.trim());
          tableRows.push(cells);
        }
        i++;
      }
      if (tableRows.length > 0) {
        const [header, ...body] = tableRows;
        elements.push(
          <div
            key={`tbl-${blockKey++}`}
            className="my-5 w-full overflow-x-auto rounded-xl border border-[#E2E8F0]"
          >
            <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-[#0B2545] text-white">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-4 py-3 font-semibold whitespace-nowrap">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] bg-white">
                {body.map((row, ri) => (
                  <tr key={ri} className={ri % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3 text-[#334155] align-top">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      continue;
    }

    // Unordered list
    if (/^[-•*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•*]\s+/, ""));
        i++;
      }
      elements.push(
        <ul key={`ul-${blockKey++}`} className="my-3.5 space-y-2 pl-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-[#334155]"
            >
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#155EEF] shrink-0" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${blockKey++}`} className="my-3.5 space-y-2.5 pl-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-[#334155]"
            >
              <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-[#155EEF] border border-blue-100 shrink-0">
                {idx + 1}
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p
        key={`p-${blockKey++}`}
        className="my-3 text-sm sm:text-[15.5px] leading-[1.78] text-[#334155]"
      >
        {renderInline(line)}
      </p>,
    );
    i++;
  }

  return <div className="space-y-1 break-words">{elements}</div>;
}

