interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-4',
} as const

export function LoadingSpinner({ size = 'md', label }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`animate-spin rounded-full border-gray-600 border-t-white ${sizeClasses[size]}`}
        role="status"
        aria-label={label ?? 'Loading'}
      />
      {label ? <p className="text-sm text-gray-400">{label}</p> : null}
    </div>
  )
}
