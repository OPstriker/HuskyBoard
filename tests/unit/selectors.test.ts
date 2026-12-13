import {
    isEventPast,
    selectAllTags,
    selectClubEventGroups,
    selectVisibleEvents,
} from '../../src/stores/selectors'
import type { CampusEvent } from '../../src/types'
import { addWeeks, daysOfWeek, isInWeek, startOfWeek } from '../../src/utils/week'

const event = (id: string, start: Date, clubId: string, tags: string[]): CampusEvent => ({
    id,
    title: id,
    clubId,
    start: start.toISOString(),
    end: start.toISOString(),
    location: '',
    description: '',
    tags,
})

const weekStart = new Date(2026, 10, 29) // Sun Nov 29 2026
const events = [
    event('thu-food', new Date(2026, 11, 3, 19), 'kasa', ['Food', 'Culture']),
    event('tue-sports', new Date(2026, 11, 1, 18), 'nuts', ['Sports']),
    event('next-week', new Date(2026, 11, 9, 18), 'kasa', ['Food']),
    event('sat-late', new Date(2026, 11, 5, 23, 59), 'nuts', ['Food']),
]
const noFilters = { weekStart, activeTags: [], activeClubIds: [] }
const ids = (list: CampusEvent[]) => list.map((e) => e.id)

describe('selectVisibleEvents', () => {
    it('shows every event in the selected week, sorted by start time', () => {
        expect(ids(selectVisibleEvents(events, noFilters))).toEqual([
            'tue-sports',
            'thu-food',
            'sat-late',
        ])
    })

    it('ORs tags within the tag group', () => {
        const result = selectVisibleEvents(events, {
            ...noFilters,
            activeTags: ['Sports', 'Culture'],
        })
        expect(ids(result)).toEqual(['tue-sports', 'thu-food'])
    })

    it('ANDs the tag group with the club group', () => {
        const result = selectVisibleEvents(events, {
            ...noFilters,
            activeTags: ['Food'],
            activeClubIds: ['nuts'],
        })
        expect(ids(result)).toEqual(['sat-late'])
    })

    it('returns an empty list when nothing matches', () => {
        expect(selectVisibleEvents(events, { ...noFilters, activeTags: ['Music'] })).toEqual([])
    })
})

describe('selectAllTags', () => {
    it('lists each tag once, alphabetically', () => {
        expect(selectAllTags(events)).toEqual(['Culture', 'Food', 'Sports'])
    })
})

describe('week helpers', () => {
    it('startOfWeek returns the same Sunday for every day of the week', () => {
        for (const day of daysOfWeek(weekStart)) {
            expect(startOfWeek(day)).toEqual(weekStart)
        }
    })

    it('daysOfWeek returns Sunday through Saturday', () => {
        expect(daysOfWeek(weekStart).map((d) => d.getDay())).toEqual([0, 1, 2, 3, 4, 5, 6])
    })

    it('isInWeek includes the first instant and excludes the next Sunday', () => {
        expect(isInWeek(weekStart, weekStart)).toBe(true)
        expect(isInWeek(addWeeks(weekStart, 1), weekStart)).toBe(false)
    })
})

describe('selectClubEventGroups', () => {
    const now = new Date(2026, 11, 4, 12) // Fri Dec 4 2026, noon

    it('splits a club’s events into upcoming (soonest first) and past (newest first)', () => {
        const list = [
            event('past-old', new Date(2026, 10, 20, 18), 'kasa', []),
            event('upcoming-late', new Date(2026, 11, 20, 18), 'kasa', []),
            event('past-recent', new Date(2026, 11, 3, 19), 'kasa', []),
            event('upcoming-soon', new Date(2026, 11, 9, 18), 'kasa', []),
            event('other-club', new Date(2026, 11, 10, 18), 'nuts', []),
        ]
        const { upcoming, past } = selectClubEventGroups(list, 'kasa', now)
        expect(ids(upcoming)).toEqual(['upcoming-soon', 'upcoming-late'])
        expect(ids(past)).toEqual(['past-recent', 'past-old'])
    })

    it('counts an event that is still happening as upcoming', () => {
        const inProgress: CampusEvent = {
            ...event('in-progress', new Date(2026, 11, 4, 11), 'kasa', []),
            end: new Date(2026, 11, 4, 13).toISOString(),
        }
        const { upcoming, past } = selectClubEventGroups([inProgress], 'kasa', now)
        expect(ids(upcoming)).toEqual(['in-progress'])
        expect(past).toEqual([])
    })

    it('returns two empty lists for a club with no events', () => {
        expect(selectClubEventGroups(events, 'no-such-club', now)).toEqual({
            upcoming: [],
            past: [],
        })
    })
})

describe('isEventPast', () => {
    const now = new Date(2026, 11, 4, 12)

    it('is true once the event has ended and false before', () => {
        expect(isEventPast(event('ended', new Date(2026, 11, 4, 11), 'kasa', []), now)).toBe(true)
        expect(isEventPast(event('later', new Date(2026, 11, 4, 13), 'kasa', []), now)).toBe(false)
    })
})
