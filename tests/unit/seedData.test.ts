// Guards the seed data (issue #2) against shapes the stores can't use.
import clubs from '../../src/data/clubs.json'
import events from '../../src/data/events.json'

describe('seed data', () => {
    it('has unique club and event ids', () => {
        expect(new Set(clubs.map((c) => c.id)).size).toBe(clubs.length)
        expect(new Set(events.map((e) => e.id)).size).toBe(events.length)
    })

    it('every event belongs to a club that exists', () => {
        const clubIds = new Set(clubs.map((c) => c.id))
        for (const e of events) expect(clubIds).toContain(e.clubId)
    })

    it('every event has valid start/end times with end after start', () => {
        for (const e of events) {
            const start = Date.parse(e.start)
            const end = Date.parse(e.end)
            expect(Number.isNaN(start), `${e.id} start`).toBe(false)
            expect(end, `${e.id} end`).toBeGreaterThan(start)
        }
    })
})
