/**
 * MindfulAI Flow - Input
 * Reusable labeled text input with leading icon and error state,
 * matching the Stitch login form fields.
 */

import type { InputHTMLAttributes } from 'react'

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string
  error?: string
  icon?: React.ReactNode
  append?: React.ReactNode
  helperId?: string
}

export function Input({
  label,
  error,
  icon,
  append,
  helperId,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-')
  const describedBy = [helperId, error ? `${inputId}-error` : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={inputId}
        className="sr-only text-[14px] leading-[20px] font-medium"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {icon !== undefined && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[14px] text-[#64748B] transition-colors duration-150 ease-out"
          >
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : undefined}
          className={
            'w-full pl-10 pr-4 py-3 rounded-md bg-white border text-[#111D32] placeholder-[#64748B] font-body text-[14px] leading-[20px] transition-colors duration-150 ease-out focus:outline-none' +
            (error
              ? ' border-[#BF0715] focus:border-[#BF0715] focus:ring-2 focus:ring-[#BF0715]/20'
              : ' border-[#E2E8F0] focus:border-[#3979E8] focus:ring-2 focus:ring-[#3979E8]/20') +
            ` ${className ?? ''}`
          }
          {...props}
        />
        {append !== undefined && (
          <span className="pointer-events-none absolute right-3">{append}</span>
        )}
      </div>
      {error && (
        <span id={`${inputId}-error`} role="alert" className="text-[13px] leading-[18px] text-[#BF0715]">
          {error}
        </span>
      )}
    </div>
  )
}
