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
