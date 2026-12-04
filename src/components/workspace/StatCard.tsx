/**
 * MindfulAI Flow - StatCard
 * Elevated metric card used across dashboard and listing pages.
 * Mirrors the Stitch "card-elevated" variant.
 */

import type { LucideProps } from 'lucide-react'
import { forwardRef } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  subtitle?: string
  icon?: React.FC<LucideProps>
  iconBg?: string
  textColor?: string
  className?: string
}

const defaultIconBg = 'bg-[#241F2C] text-[#D8B4CE]'

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  ({ label, value, subtitle, icon: Icon, iconBg, textColor, className }, ref) => {
    return (
      <div
        ref={ref}
        className={
          'h-full bg-[#1D1925] border border-[#292331] shadow-[0_8px_30px_rgba(0,0,0,0.35)] rounded-[16px] p-5 flex flex-col justify-between gap-2 ' +
          (className ?? '')
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[16px] font-medium text-[#B6ACBE]">
            {label}
          </span>
          {Icon && (
            <span className={`w-8 h-8 rounded-lg inline-flex items-center justify-center ${iconBg ?? defaultIconBg}`}>
              <Icon className="w-4 h-4" />
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p
            className={
              'text-[22px] leading-[28px] font-semibold tabular-nums ' +
              (textColor ?? 'text-[#F5F1F7]')
            }
          >
            {value}
          </p>
          {subtitle && (
            <span className="text-[13px] leading-[16px] text-[#B6ACBE]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    )
  }
)

StatCard.displayName = 'StatCard'
