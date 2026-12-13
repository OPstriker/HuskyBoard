import { generatePath } from 'react-router'

/**
 * Every route pattern in the app, defined in one place.
 * Use these (or the helpers below) instead of typing path strings by hand.
 */
export const ROUTES = {
    home: '/',
    event: '/events/:eventId',
    savedEvents: '/saved',
    clubs: '/clubs',
    club: '/clubs/:clubId',
} as const

/** URL of an event's page, e.g. eventPath('kasa-hwachae-night') -> '/events/kasa-hwachae-night' */
export const eventPath = (eventId: string) => generatePath(ROUTES.event, { eventId })

/** URL of a club's profile, e.g. clubPath('kasa') -> '/clubs/kasa' */
export const clubPath = (clubId: string) => generatePath(ROUTES.club, { clubId })
