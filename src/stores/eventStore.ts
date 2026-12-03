import { create } from 'zustand'
import eventsSeed from '../data/events.json'
import type { CampusEvent } from '../types'

export interface EventState {
    events: CampusEvent[]
}

/** All campus events, seeded from src/data/events.json. */
export const createEventStore = (events: CampusEvent[] = eventsSeed) =>
    create<EventState>()(() => ({ events }))

export const useEventStore = createEventStore()

/** Selector: the event with the given id, or undefined. */
export const selectEventById = (id: string | undefined) => (state: EventState) =>
    state.events.find((e) => e.id === id)
