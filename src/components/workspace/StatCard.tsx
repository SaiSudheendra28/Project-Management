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

const defaultIconBg = 'bg-[#F2F3F5] text-[#0D0E10]'

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  ({ label, value, subtitle, icon: Icon, iconBg, textColor, className }, ref) => {
    return (
      <div
        ref={ref}
        className={
          'h-full bg-[#FFFFFF]/75 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-md p-5 flex flex-col justify-between gap-2 ' +
          (className ?? '')
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[16px] font-medium text-[#55585E]">
            {label}
          </span>
          {Icon && (
            <span className={`w-8 h-8 rounded inline-flex items-center justify-center ${iconBg ?? defaultIconBg}`}>
              <Icon className="w-4 h-4" />
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p
            className={
              'text-[20px] leading-[28px] font-semibold tabular-nums ' +
              (textColor ?? 'text-[#0D0E10]')
            }
          >
            {value}
          </p>
          {subtitle && (
            <span className="text-[13px] leading-[16px] text-[#55585E]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    )
  }
)

StatCard.displayName = 'StatCard'
