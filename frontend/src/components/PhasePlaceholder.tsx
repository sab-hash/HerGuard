export interface PageStubProps {
  title: string;
  phase: string;
  summary: string;
}

export function PhasePlaceholder({ title, phase, summary }: PageStubProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
        {phase}
      </span>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{summary}</p>
    </div>
  );
}
