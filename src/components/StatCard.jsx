export default function StatCard({ title, value, subtitle, badge }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-sm transition hover:border-slate-700">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        {badge && (
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-white">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}
