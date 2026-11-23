import { Download, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  exportReportAsMarkdown,
  getTotalReportWordCount,
  REPORT_SECTIONS,
  STRATEGY_REPORT_META,
} from '../data/reportContent';

export default function StrategyReportView() {
  const [activeSectionId, setActiveSectionId] = useState(REPORT_SECTIONS[0].id);
  const wordCount = useMemo(() => getTotalReportWordCount(), []);

  const handleDownloadMarkdown = () => {
    const markdown = exportReportAsMarkdown();
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Mama_Mboga_Digital_Strategy_Report.md';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleJump = (id: string) => {
    setActiveSectionId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Document Masthead */}
      <header className="pb-8 border-b border-[#16241C]/12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#536358]">
            <span className="font-medium text-[#1B5E3A]">
              Deliverable B · {STRATEGY_REPORT_META.courseCodes}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{wordCount.toLocaleString()} words</span>
            <span aria-hidden="true">·</span>
            <span>Target: {STRATEGY_REPORT_META.targetWordRange}</span>
          </div>

          <h1
            className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#16241C] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {STRATEGY_REPORT_META.documentTitle}
          </h1>

          <p className="mt-2 text-sm text-[#536358]">
            Client: {STRATEGY_REPORT_META.preparedFor} · {STRATEGY_REPORT_META.preparedBy}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#16241C] bg-[#F2F0EB] hover:bg-[#E7E4DC] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E3A] hover:bg-[#14472C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </header>

      {/* Two-Column Editorial Layout: Sticky Index + 68ch Report Prose */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-1 no-print">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#536358] mb-3">
            Report Chapters
          </p>
          {REPORT_SECTIONS.map((sec) => {
            const active = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJump(sec.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1B5E3A]/10 text-[#1B5E3A] font-semibold'
                    : 'text-[#536358] hover:text-[#16241C] hover:bg-[#F2F0EB]'
                }`}
              >
                <span className="font-mono mr-2">{sec.number}.</span>
                <span>{sec.title}</span>
              </button>
            );
          })}
        </aside>

        <article className="lg:col-span-9 max-w-[70ch] space-y-14">
          {REPORT_SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 pb-10 border-b border-[#16241C]/10 last:border-b-0"
            >
              <p className="font-mono text-xs font-medium text-[#1B5E3A]">
                Chapter {section.number}
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#16241C]">
                {section.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#536358]">{section.subtitle}</p>

              <div className="mt-6 space-y-7">
                {section.subsections.map((sub) => (
                  <div key={sub.heading} className="space-y-3">
                    <h3 className="text-base font-semibold text-[#16241C]">
                      {sub.heading}
                    </h3>
                    {sub.paragraphs.map((para, idx) => (
                      <p
                        key={idx}
                        className="text-[15px] leading-[1.7] text-[#16241C]/90"
                      >
                        {para}
                      </p>
                    ))}
                    {sub.bulletPoints && (
                      <ul className="mt-3 space-y-2.5 pl-5 list-disc marker:text-[#1B5E3A]">
                        {sub.bulletPoints.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="text-[15px] leading-[1.65] text-[#16241C]/90"
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
