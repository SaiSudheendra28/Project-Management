/**
 * MindfulAI Flow - StatusBadge
 * Pill-shaped status indicator matching Stitch variants:
 * Active / In Progress -> info (#27292D container), Completed -> success (#006D30),
 * Pending -> surface-muted, Overdue -> error (#B91C1C).
 */

type StatusVariant = 'Active' | 'Completed' | 'Pending' | 'In Progress' | 'Overdue' | string

const variantStyles: Record<string, string> = {
  Active: 'bg-[#C9A2D0]/20 text-[#E5C6DC] border border-[#C9A2D0]/30',
  Completed: 'bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/30',
  Pending: 'bg-[#292331] text-[#B6ACBE] border border-[#3B3447]',
  'In Progress': 'bg-[#38BDF8]/15 text-[#7DD3FC] border border-[#38BDF8]/30',
  Overdue: 'bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30',
}

export function StatusBadge({
  status,
  className,
}: {
  status: StatusVariant
  className?: string
}) {
  return (
    <span
      className={
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium text-[12px] leading-[16px] ' +
        (variantStyles[status] ?? variantStyles.Pending) +
        ' ' +
        (className ?? '')
      }
    >
      {status}
    </span>
  )
}
