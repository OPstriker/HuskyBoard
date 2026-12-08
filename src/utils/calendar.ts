import { startOfWeek } from './week'

const MINI_CALENDAR_CELLS = 42

export function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    )
}

export function formatIsoDate(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

/** Parses YYYY-MM-DD or MM/DD/YYYY into a local Date, or null if invalid. */
export function parseDateInput(raw: string): Date | null {
    const trimmed = raw.trim()
    let year: number
    let month: number
    let day: number

    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed)
    const usMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)

    if (isoMatch) {
        year = Number(isoMatch[1])
        month = Number(isoMatch[2])
        day = Number(isoMatch[3])
    } else if (usMatch) {
        month = Number(usMatch[1])
        day = Number(usMatch[2])
        year = Number(usMatch[3])
    } else {
        return null
    }

    if (month < 1 || month > 12 || day < 1 || day > 31) return null
    const parsed = new Date(year, month - 1, day)
    if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        return null
    }
    return parsed
}

export function formatWeekRange(days: Date[]): string {
    const first = days[0]
    const last = days[days.length - 1]
    const shortMonth = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' })

    if (first.getFullYear() !== last.getFullYear()) {
        return `${shortMonth(first)} ${first.getDate()}, ${first.getFullYear()} – ${shortMonth(last)} ${last.getDate()}, ${last.getFullYear()}`
    }
    if (first.getMonth() !== last.getMonth()) {
        return `${shortMonth(first)} ${first.getDate()} – ${shortMonth(last)} ${last.getDate()}, ${last.getFullYear()}`
    }
    return `${shortMonth(first)} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`
}

export function formatTimeRange(startIso: string, endIso: string): string {
    const start = new Date(startIso)
    const end = new Date(endIso)
    const startPeriod = start.getHours() >= 12 ? 'PM' : 'AM'
    const endPeriod = end.getHours() >= 12 ? 'PM' : 'AM'

    const formatClock = (d: Date, includePeriod: boolean) => {
        const hour24 = d.getHours()
        const hour12 = hour24 % 12 || 12
        const minutes = d.getMinutes()
        const timeStr =
            minutes === 0 ? `${hour12}` : `${hour12}:${String(minutes).padStart(2, '0')}`
        return includePeriod ? `${timeStr} ${hour24 >= 12 ? 'PM' : 'AM'}` : timeStr
    }

    if (startPeriod === endPeriod) {
        return `${formatClock(start, false)} – ${formatClock(end, true)}`
    }
    return `${formatClock(start, true)} – ${formatClock(end, true)}`
}

export function formatFullDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    })
}

export function getMonthGridDays(year: number, month: number): Date[] {
    const firstOfMonth = new Date(year, month, 1)
    const gridStart = startOfWeek(firstOfMonth)
    return Array.from(
        { length: MINI_CALENDAR_CELLS },
        (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i),
    )
}
