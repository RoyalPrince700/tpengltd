export type BookingDraft = {
  serviceId: string
  preferredDate: string
  preferredTime: string
  companyName: string
  phone: string
  notes: string
}

type StoredBookingDraft = BookingDraft & {
  savedAt: number
}

const DRAFT_KEY = 'tpeng_booking_draft'
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000

function isValidDraft(value: Partial<BookingDraft> | null | undefined): value is BookingDraft {
  return Boolean(value?.serviceId && value.preferredDate && value.preferredTime && value.phone)
}

function migrateLegacySessionDraft() {
  try {
    const legacy = sessionStorage.getItem(DRAFT_KEY)
    if (!legacy) return
    if (!localStorage.getItem(DRAFT_KEY)) {
      localStorage.setItem(DRAFT_KEY, legacy)
    }
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Ignore storage access errors
  }
}

export function saveBookingDraft(draft: BookingDraft) {
  const payload: StoredBookingDraft = {
    ...draft,
    savedAt: Date.now(),
  }
  localStorage.setItem(DRAFT_KEY, JSON.stringify(payload))
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Ignore storage access errors
  }
}

export function readBookingDraft(): BookingDraft | null {
  migrateLegacySessionDraft()

  const raw = localStorage.getItem(DRAFT_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<StoredBookingDraft>
    const savedAt = typeof parsed.savedAt === 'number' ? parsed.savedAt : 0

    if (!isValidDraft(parsed)) {
      clearBookingDraft()
      return null
    }

    if (savedAt && Date.now() - savedAt > DRAFT_TTL_MS) {
      clearBookingDraft()
      return null
    }

    return {
      serviceId: parsed.serviceId,
      preferredDate: parsed.preferredDate,
      preferredTime: parsed.preferredTime,
      companyName: parsed.companyName || '',
      phone: parsed.phone,
      notes: parsed.notes || '',
    }
  } catch {
    clearBookingDraft()
    return null
  }
}

export function clearBookingDraft() {
  localStorage.removeItem(DRAFT_KEY)
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Ignore storage access errors
  }
}

export function hasBookingDraft() {
  return Boolean(readBookingDraft())
}
