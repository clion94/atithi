'use client'

import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils/cn'
import type { RoomStatus, ReservationStatus } from '@/types'

type BadgeVariant = 'green' | 'amber' | 'blue' | 'red' | 'gray' | 'teal' | 'purple'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  green: 'bg-green-500/12 text-green-700',
  amber: 'bg-amber-500/15 text-amber-700',
  blue: 'bg-blue-500/12 text-blue-700',
  red: 'bg-red-500/12 text-red-700',
  gray: 'bg-gray-500/12 text-gray-600',
  teal: 'bg-teal-500/12 text-teal-700',
  purple: 'bg-purple-500/12 text-purple-700',
}

export default function Badge({ variant = 'gray', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

const ROOM_VARIANT: Record<RoomStatus, BadgeVariant> = {
  clean: 'green',
  dirty: 'amber',
  inspected: 'blue',
  out_of_order: 'red',
  do_not_disturb: 'gray',
}

const RESERVATION_VARIANT: Record<ReservationStatus, BadgeVariant> = {
  confirmed: 'blue',
  checked_in: 'green',
  checked_out: 'gray',
  cancelled: 'red',
  no_show: 'amber',
}

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  const { t } = useTranslation()
  return <Badge variant={ROOM_VARIANT[status]}>{t(`room.status.${status}`)}</Badge>
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const { t } = useTranslation()
  return <Badge variant={RESERVATION_VARIANT[status]}>{t(`reservation.status.${status}`)}</Badge>
}
