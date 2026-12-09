// FR-5: the .ics file the Event Page downloads.
import eventsSeed from '../../src/data/events.json'
import type { CampusEvent } from '../../src/types'
import { createIcs, escapeIcsText, icsFileName, toIcsDateTime } from '../../src/utils/ics'

const hwachaeNight = eventsSeed.find((e) => e.id === 'kasa-hwachae-night') as CampusEvent
const NOW = new Date('2026-12-01T12:00:00Z')

describe('toIcsDateTime', () => {
    it('converts an ISO date-time with an offset to UTC', () => {
        expect(toIcsDateTime('2026-12-03T19:00:00-05:00')).toBe('20261204T000000Z')
    })
})

describe('escapeIcsText', () => {
    it('escapes backslashes, semicolons, commas and new lines', () => {
        expect(escapeIcsText('a\\b; c, d\ne')).toBe('a\\\\b\\; c\\, d\\ne')
    })
})

describe('createIcs', () => {
    const ics = createIcs(hwachaeNight, 'Korean American Student Association', NOW)
    const lines = ics.split('\r\n')

    it('is a calendar with one event', () => {
        expect(lines[0]).toBe('BEGIN:VCALENDAR')
        expect(lines).toContain('BEGIN:VEVENT')
        expect(lines).toContain('END:VEVENT')
        expect(lines.at(-2)).toBe('END:VCALENDAR')
    })

    it("includes the event's title, times, location and tags", () => {
        expect(lines).toContain('UID:kasa-hwachae-night@huskyboard')
        expect(lines).toContain('SUMMARY:Hwachae Night')
        expect(lines).toContain('DTSTART:20261204T000000Z')
        expect(lines).toContain('DTEND:20261204T020000Z')
        expect(lines).toContain('DTSTAMP:20261201T120000Z')
        expect(lines).toContain('LOCATION:Curry Student Center 226')
        expect(lines).toContain('CATEGORIES:Food,Culture')
    })

    it('puts the club name and description in the description', () => {
        // Undo line wrapping (a line break followed by a space) before checking.
        const unfolded = ics.replace(/\r\n /g, '')
        expect(unfolded).toContain(
            'DESCRIPTION:Hosted by Korean American Student Association.\\n\\nJoin us for a fun night',
        )
    })

    it('uses CRLF line endings and wraps lines longer than 75 bytes', () => {
        expect(ics.endsWith('\r\n')).toBe(true)
        expect(ics.replace(/\r\n/g, '')).not.toContain('\n')
        for (const line of lines) {
            expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
        }
    })

    it('leaves out CATEGORIES when the event has no tags', () => {
        const noTags = createIcs({ ...hwachaeNight, tags: [] }, 'KASA', NOW)
        expect(noTags).not.toContain('CATEGORIES')
    })
})

describe('icsFileName', () => {
    it("is the event's id with an .ics extension", () => {
        expect(icsFileName(hwachaeNight)).toBe('kasa-hwachae-night.ics')
    })
})
