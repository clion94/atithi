'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useCalendar } from '@/hooks/useCalendar'
import { usePropertyToday } from '@/hooks/usePropertyToday'
import ErrorState from '@/components/ui/ErrorState'
import Spinner from '@/components/ui/Spinner'
import { cn } from '@/lib/utils/cn'
import type { RoomStatus } from '@/types'

// Occupied rooms are solid ink (nothing to sell); vacant rooms take their status color.
const VACANT: Record<RoomStatus, string> = {
  clean: 'bg-green-50 ring-green-600/40 text-green-800',
  inspected: 'bg-blue-50 ring-blue-600/40 text-blue-800',
  dirty: 'bg-amber-100 ring-amber-600/40 text-amber-900',
  out_of_order:
    'bg-[repeating-linear-gradient(135deg,#fef2f2,#fef2f2_6px,#fee2e2_6px,#fee2e2_12px)] ring-red-600/40 text-red-800',
  do_not_disturb: 'bg-gray-100 ring-gray-500/40 text-gray-700',
}

/** The front-desk key board: every room, what state it is in, and who has it. */
export default function RoomRack() {
  const { t } = useTranslation()
  const today = usePropertyToday()
  const { data, isPending, error, refetch } = useCalendar(today)

  if (error) return <ErrorState message={error.message} onRetry={() => refetch()} />
  if (isPending || !today) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }
  if (data.rooms.length === 0) return null

  const floors = [...new Set(data.rooms.map((r) => r.floor ?? 0))].sort((a, b) => a - b)

  return (
    <section aria-label={t('dashboard.roomRack')} className="rounded-2xl bg-white ring-1 ring-black/10 p-3 md:p-4 space-y-2">
      {floors.map((floor) => (
        <ul key={floor} className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
          {data.rooms
            .filter((r) => (r.floor ?? 0) === floor)
            .map((room) => {
              const stays = data.stays.filter((s) => s.room_id === room.id)
              const inHouse = stays.find((s) => s.status === 'checked_in')
              const arrival = stays.find((s) => s.status === 'confirmed' && s.check_in_date === today)
              const stay = inHouse ?? arrival
              const due = inHouse && inHouse.check_out_date <= today

              const note = inHouse
                ? (due ? t('dashboard.dueOut') : inHouse.guest?.last_name)
                : arrival
                  ? t('dashboard.arriving')
                  : t(`room.status.${room.status}`)
              const meaning = inHouse
                ? `${t('reservation.status.checked_in')}, ${inHouse.guest?.first_name} ${inHouse.guest?.last_name}${due ? `, ${t('dashboard.dueOut')}` : ''}`
                : arrival
                  ? `${t(`room.status.${room.status}`)}, ${t('dashboard.arriving')}`
                  : t(`room.status.${room.status}`)
              const href = stay
                ? `/reservations/${stay.id}`
                : room.status === 'clean' || room.status === 'inspected'
                  ? `/reservations/new?room=${room.id}&checkIn=${today}`
                  : '/housekeeping'

              return (
                <li key={room.id}>
                  <Link
                    href={href}
                    title={meaning}
                    aria-label={`${t('room.title', { room: room.number })}: ${meaning}`}
                    className={cn(
                      'relative block rounded-xl px-2.5 pt-2.5 pb-2 ring-1 ring-inset transition hover:ring-2 hover:ring-primary',
                      inHouse ? 'bg-secondary text-white ring-secondary' : VACANT[room.status],
                      due && 'ring-2 ring-amber-400',
                      arrival && !inHouse && 'ring-2 ring-primary'
                    )}
                  >
                    {/* the hole a key tag hangs from */}
                    <span aria-hidden className="absolute right-2 top-2 h-2 w-2 rounded-full bg-white shadow-[inset_0_1px_1px_rgb(0_0_0/0.35)]" />
                    <span className="room-number block text-2xl">{room.number}</span>
                    <span className="mt-1.5 line-clamp-2 min-h-[2lh] break-words text-[13px] font-medium leading-tight">{note}</span>
                  </Link>
                </li>
              )
            })}
        </ul>
      ))}
    </section>
  )
}
