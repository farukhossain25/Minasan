import { cn } from '../lib/utils';

export function NeuCard({ className, children, as: Tag = 'div', ...props }) {
  return <Tag className={cn('neu p-5 md:p-6', className)} {...props}>{children}</Tag>;
}

export function NeuButton({ className, children, active = false, ...props }) {
  return (
    <button className={cn('neu-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold', active && 'pressed text-accent', className)} {...props}>
      {children}
    </button>
  );
}

export function IconButton({ className, children, label, ...props }) {
  return (
    <button aria-label={label} title={label} className={cn('icon-btn', className)} {...props}>
      {children}
    </button>
  );
}

export function SectionTitle({ jp, bn, sub, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent jp">{jp}</div>
        <h2 className="section-title">{bn}</h2>
        {sub && <p className="subtext mt-1 text-sm">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function ProgressBar({ value, className }) {
  return (
    <div className={cn('neu-inset h-3 overflow-hidden rounded-full p-0.5', className)}>
      <div className="h-full rounded-full bg-success transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function StatCard({ icon: Icon, value, label, tone = 'accent' }) {
  return (
    <NeuCard className="flex items-center gap-4 !p-4">
      <div className={cn('neu-inset flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', tone === 'accent' ? 'text-accent' : 'text-success')}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <div className="text-xl font-extrabold">{value}</div>
        <div className="subtext truncate text-xs">{label}</div>
      </div>
    </NeuCard>
  );
}

export function EmptyState({ text }) {
  return <NeuCard className="text-center subtext">{text}</NeuCard>;
}
