import type { ReactNode } from 'react'

interface PageProps {
  children: ReactNode
  className?: string
}

export function Page({ children, className = '' }: PageProps) {
  return (
    <div className={`px-4 pt-6 page-content max-w-lg mx-auto ${className}`}>
      {children}
    </div>
  )
}

export function PageAction({ children, className = '' }: PageProps) {
  return (
    <div className={`px-4 pt-6 page-content-action max-w-lg mx-auto ${className}`}>
      {children}
    </div>
  )
}
