// Builds .ics calendar files (the iCalendar format, RFC 5545) so students can add an
// event to Google Calendar, Apple Calendar or Outlook (FR-5).

import type { CampusEvent } from '../types'

/** The iCalendar format requires Windows-style line endings. */
const CRLF = '\r\n'

/** Lines longer than this many bytes must be wrapped onto the next line. */
const MAX_LINE_BYTES = 75

/**
 * Converts an ISO date-time to the iCalendar UTC format.
 * e.g. "2026-12-03T19:00:00-05:00" -> "20261204T000000Z"
 */
export function toIcsDateTime(iso: string): string {
    return new Date(iso)
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '')
}

/** Escapes characters that have a special meaning in iCalendar text values. */
export function escapeIcsText(text: string): string {
    return text
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r?\n/g, '\\n')
}

/** Wraps a line longer than 75 bytes; each continuation line starts with a space. */
function foldLine(line: string): string {
    const encoder = new TextEncoder()
    const parts: string[] = []
    let current = ''
    let currentBytes = 0

    for (const char of line) {
        const charBytes = encoder.encode(char).length
        // The leading space on continuation lines counts toward the limit.
        const limit = parts.length === 0 ? MAX_LINE_BYTES : MAX_LINE_BYTES - 1
        if (currentBytes + charBytes > limit) {
            parts.push(current)
            current = ''
            currentBytes = 0
        }
        current += char
        currentBytes += charBytes
    }
    parts.push(current)

    return parts.join(`${CRLF} `)
}

/** The contents of an .ics file for one event. `now` is only passed in by tests. */
export function createIcs(event: CampusEvent, clubName: string, now: Date = new Date()): string {
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//HuskyBoard//Campus Events//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${event.id}@huskyboard`,
        `DTSTAMP:${toIcsDateTime(now.toISOString())}`,
        `DTSTART:${toIcsDateTime(event.start)}`,
        `DTEND:${toIcsDateTime(event.end)}`,
        `SUMMARY:${escapeIcsText(event.title)}`,
        `LOCATION:${escapeIcsText(event.location)}`,
        `DESCRIPTION:${escapeIcsText(`Hosted by ${clubName}.\n\n${event.description}`)}`,
        ...(event.tags.length > 0 ? [`CATEGORIES:${event.tags.map(escapeIcsText).join(',')}`] : []),
        'END:VEVENT',
        'END:VCALENDAR',
    ]
    return lines.map(foldLine).join(CRLF) + CRLF
}

/** File name for an event's .ics file, e.g. "kasa-hwachae-night.ics". */
export function icsFileName(event: CampusEvent): string {
    return `${event.id}.ics`
}

/**
 * Makes the browser download the event's .ics file. Returns the file name so
 * the page can show it in the confirmation message.
 */
export function downloadIcs(event: CampusEvent, clubName: string): string {
    const fileName = icsFileName(event)
    const blob = new Blob([createIcs(event, clubName)], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    // Give the browser a moment to start the download before freeing the file.
    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return fileName
}
