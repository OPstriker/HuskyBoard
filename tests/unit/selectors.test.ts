import { selectAllTags, selectVisibleEvents } from '../../src/stores/selectors'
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
        expect(ids(selectVisibleEvents(events, noFilters))).toEqual(['tue-sports', 'thu-food', 'sat-late'])
    })

    it('ORs tags within the tag group', () => {
        const result = selectVisibleEvents(events, { ...noFilters, activeTags: ['Sports', 'Culture'] })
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
