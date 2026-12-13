import type { CampusEvent } from '../types'
import { isInWeek } from '../utils/week'

export interface EventFilters {
    weekStart: Date
    activeTags: string[]
    activeClubIds: string[]
}

/**
 * Events shown on the calendar for the selected week and sidebar filters.
 *
 * - No filters selected: every event in the week.
 * - Within a group, filters are OR'd: Food + Culture shows events tagged either.
 * - Across groups, filters are AND'd: a tag and a club shows that club's events with that tag.
 *
 * Results are sorted by start time.
 */
export function selectVisibleEvents(events: CampusEvent[], filters: EventFilters): CampusEvent[] {
    const { weekStart, activeTags, activeClubIds } = filters
    return events
        .filter((e) => isInWeek(new Date(e.start), weekStart))
        .filter((e) => activeTags.length === 0 || e.tags.some((t) => activeTags.includes(t)))
        .filter((e) => activeClubIds.length === 0 || activeClubIds.includes(e.clubId))
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
}

/** Every distinct tag across events, alphabetically, for building the sidebar. */
export function selectAllTags(events: CampusEvent[]): string[] {
    return [...new Set(events.flatMap((e) => e.tags))].sort((a, b) => a.localeCompare(b))
}

/** An event has passed once its end time is before `now`. */
export function isEventPast(event: CampusEvent, now: Date): boolean {
    return new Date(event.end).getTime() < now.getTime()
}

export interface ClubEventGroups {
    /** Events that haven't ended yet, soonest first. */
    upcoming: CampusEvent[]
    /** Events that have ended, most recent first. */
    past: CampusEvent[]
}

/**
 * A club's events for its profile page, split into upcoming and past.
 * An event happening right now counts as upcoming.
 */
export function selectClubEventGroups(
    events: CampusEvent[],
    clubId: string,
    now: Date,
): ClubEventGroups {
    const byStart = (a: CampusEvent, b: CampusEvent) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    const clubEvents = events.filter((e) => e.clubId === clubId)
    return {
        upcoming: clubEvents.filter((e) => !isEventPast(e, now)).sort(byStart),
        past: clubEvents.filter((e) => isEventPast(e, now)).sort((a, b) => byStart(b, a)),
    }
}
