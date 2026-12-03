/**
 * MindfulAI Flow - StatusBadge
 * Pill-shaped status indicator matching Stitch variants:
 * Active / In Progress -> info (#27292D container), Completed -> success (#006D30),
 * Pending -> surface-muted, Overdue -> error (#B91C1C).
 */

type StatusVariant = 'Active' | 'Completed' | 'Pending' | 'In Progress' | 'Overdue' | string

const variantStyles: Record<string, string> = {
  Active: 'bg-[#ECEEEF] text-[#0D0E10]',
  Completed: 'bg-[#ECFDF3] text-[#003916]',
  Pending: 'bg-[#E8EAED] text-[#55585E]',
  'In Progress': 'bg-[#ECEEEF] text-[#27292D]',
  Overdue: 'bg-[#FFEDEA] text-[#690005]',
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
