// Domain types shared across the app. Seed data in src/data must match these shapes.

/** An ISO 8601 date-time string, e.g. "2026-12-02T19:00:00-05:00". */
export type IsoDateTime = string

export interface Club {
    id: string
    name: string
    description: string
    /** Optional path or URL to the club's profile image. */
    logoUrl?: string
}

export interface CampusEvent {
    id: string
    title: string
    /** References Club.id */
    clubId: string
    start: IsoDateTime
    end: IsoDateTime
    location: string
    description: string
    /** Free-form tags used by the sidebar filter, e.g. "Food", "Culture". */
    tags: string[]
    /** Optional path or URL to the event's poster graphic. */
    posterUrl?: string
}

export interface SavedEvent {
    eventId: string
    /** When the student saved it; lets Saved Events sort newest first. */
    savedAt: IsoDateTime
}

/** Per-student state. There is no login, so there is exactly one student. */
export interface Student {
    savedEvents: SavedEvent[]
    followedClubIds: string[]
}
