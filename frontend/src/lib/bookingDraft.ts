export type BookingDraft = {
  serviceId: string
  preferredDate: string
  preferredTime: string
  companyName: string
  phone: string
  notes: string
}

const DRAFT_KEY = 'tpeng_booking_draft'

export function saveBookingDraft(draft: BookingDraft) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function readBookingDraft(): BookingDraft | null {
  const raw = sessionStorage.getItem(DRAFT_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as BookingDraft
    if (!parsed?.serviceId || !parsed.preferredDate || !parsed.preferredTime || !parsed.phone) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function clearBookingDraft() {
  sessionStorage.removeItem(DRAFT_KEY)
}

export function hasBookingDraft() {
  return Boolean(readBookingDraft())
}
