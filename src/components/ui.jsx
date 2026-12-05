import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export function NeuCard({ className, children, as: Tag = 'div', interactive = false, ...props }) {
  return (
    <Tag className={cn('neu p-5 md:p-6', interactive && 'card-hover', className)} {...props}>
      {children}
    </Tag>
  );
}

export function NeuButton({
  className,
  children,
  active = false,
  variant = 'secondary',
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: '',
    soft: 'btn-soft',
    ghost: 'btn-ghost',
    success: 'btn-success',
  };
  return (
    <button
      type={type}
      className={cn('neu-btn inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold', variants[variant], active && 'pressed text-accent', className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ className, children, label, type = 'button', ...props }) {
  return (
    <button type={type} aria-label={label} title={label} className={cn('icon-btn', className)} {...props}>
      {children}
    </button>
  );
}

export function SectionTitle({ jp, bn, sub, action, as: Heading = 'h1' }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="eyebrow jp">{jp}</div>
        <Heading className="section-title mt-1.5">{bn}</Heading>
        {sub && <p className="subtext mt-2 max-w-3xl text-sm leading-6">{sub}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export function ProgressBar({ value, className, label = 'অগ্রগতি' }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className={cn('h-2.5 overflow-hidden rounded-full bg-[var(--surface-strong)]', className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safe)}
    >
      <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${safe}%` }} />
    </div>
  );
}

export function StatCard({ icon: Icon, value, label, tone = 'accent', className }) {
  return (
    <NeuCard className={cn('flex items-center gap-3.5 !p-4', className)}>
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px]', tone === 'accent' ? 'bg-accent/10 text-accent' : 'bg-success/10 text-success')}>
        <Icon size={21} />
      </div>
      <div className="min-w-0">
        <div className="text-xl font-extrabold leading-tight">{value}</div>
        <div className="subtext truncate text-xs">{label}</div>
      </div>
    </NeuCard>
  );
}

export function EmptyState({ text, action }) {
  return (
    <NeuCard className="py-10 text-center">
      <p className="subtext text-sm">{text}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </NeuCard>
  );
}

export function Badge({ children, tone = 'neutral', className }) {
  return <span className={cn('badge', tone === 'accent' && 'badge-accent', tone === 'success' && 'badge-success', className)}>{children}</span>;
}

export function Breadcrumbs({ items, className }) {
  return (
    <nav aria-label="ব্রেডক্রাম্ব" className={cn('mb-4 flex min-w-0 flex-wrap items-center gap-1 text-xs font-semibold', className)}>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="inline-flex min-w-0 items-center gap-1">
            {index > 0 && <ChevronRight size={13} className="subtext shrink-0" aria-hidden="true" />}
            {item.to && !last ? (
              <Link to={item.to} className="subtext inline-flex min-h-[44px] min-w-[44px] items-center justify-center truncate rounded px-2 py-2 transition hover:text-accent">{item.label}</Link>
            ) : (
              <span className={cn('truncate px-1 py-1', last ? 'text-[var(--text)]' : 'subtext')} aria-current={last ? 'page' : undefined}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function LevelSwitch({ level, onChange, levels = ['N5', 'N4'], label = 'লেভেল' }) {
  return (
    <div className="inline-flex rounded-[13px] border border-[var(--line)] bg-[var(--surface-subtle)] p-1" role="group" aria-label={label}>
      {levels.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          aria-pressed={level === item}
          className={cn('min-h-[44px] min-w-[44px] rounded-[9px] px-3.5 text-xs font-extrabold transition', level === item ? 'bg-[var(--surface)] text-accent shadow-sm' : 'subtext hover:text-accent')}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
