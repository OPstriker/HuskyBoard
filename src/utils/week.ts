// Week helpers for the weekly calendar. Weeks start on Sunday, matching the prototype.
// All functions work in the browser's local time zone and never mutate their inputs.

const DAYS_PER_WEEK = 7

/** Midnight on the Sunday that starts the week containing `date`. */
export function startOfWeek(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay())
}

/** `date` moved by `weeks` whole weeks (negative moves backward). */
export function addWeeks(date: Date, weeks: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + weeks * DAYS_PER_WEEK)
}

/** The seven days (at midnight) of the week starting on `weekStart`. */
export function daysOfWeek(weekStart: Date): Date[] {
    return Array.from(
        { length: DAYS_PER_WEEK },
        (_, i) => new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i),
    )
}

/** True if `date` falls in the week that starts on `weekStart`. */
export function isInWeek(date: Date, weekStart: Date): boolean {
    const start = startOfWeek(weekStart).getTime()
    const end = addWeeks(new Date(start), 1).getTime()
    const t = date.getTime()
    return t >= start && t < end
}
