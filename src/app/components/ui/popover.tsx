'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface PopoverProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

const PopoverContext = React.createContext<{
  open: boolean
  setOpen: (open: boolean) => void
} | null>(null)

export function Popover({ open, onOpenChange, children }: PopoverProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isControlled = open !== undefined
  const actualOpen = isControlled ? open : internalOpen

  const setOpen = (value: boolean) => {
    if (!isControlled) setInternalOpen(value)
    onOpenChange?.(value)
  }

  return (
    <PopoverContext.Provider value={{ open: actualOpen, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </PopoverContext.Provider>
  )
}

export function PopoverTrigger({
  asChild,
  children,
}: {
  asChild?: boolean
  children: React.ReactElement
}) {
  const context = React.useContext(PopoverContext)
  if (!context) throw new Error('PopoverTrigger must be used within Popover')
  const { setOpen, open } = context

  const triggerProps = {
    onClick: () => setOpen(!open),
  }

  return asChild ? (
    React.cloneElement(children, triggerProps)
  ) : (
    <button {...triggerProps} className="focus:outline-none">
      {children}
    </button>
  )
}

export function PopoverContent({
  children,
  align = 'center',
  className,
}: {
  children: React.ReactNode
  align?: 'start' | 'center' | 'end'
  className?: string
}) {
  const context = React.useContext(PopoverContext)
  const ref = React.useRef<HTMLDivElement>(null)
  if (!context) throw new Error('PopoverContent must be used within Popover')
  const { open, setOpen } = context

  // close when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open, setOpen])

  if (!open) return null

  const alignment =
    align === 'start'
      ? 'left-0'
      : align === 'end'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2'

  return (
    <div
      ref={ref}
      className={cn(
        'absolute z-50 mt-2 rounded-md border bg-white shadow-md p-2',
        'animate-in fade-in-0 zoom-in-95 duration-150',
        alignment,
        className
      )}
    >
      {children}
    </div>
  )
}
