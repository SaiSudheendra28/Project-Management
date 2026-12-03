/**
 * MindfulAI Flow - Button
 * Reusable button component aligned with the Stitch login design system.
 *
 * Variants mirror the exported Stitch design tokens:
 * - primary:  primary-blue-accessible fill (#2B6BE0), hover #0059C5
 * - secondary: surface fill with border (#E2E8F0), text #111D32
 */

import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
}

const baseStyles =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60'

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2B6BE0] text-white hover:bg-[#0059C5] active:bg-[#0059C5] focus-visible:ring-[#3979E8]',
  secondary:
    'bg-white border border-[#E2E8F0] text-[#111D32] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] focus-visible:ring-[#3979E8]',
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className ?? ''}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg
          className="w-4 h-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : (
        children
      )}
    </button>
  )
}
