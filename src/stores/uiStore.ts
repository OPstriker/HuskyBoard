import { create } from 'zustand'
import { addWeeks, startOfWeek } from '../utils/week'

export interface UiState {
    /** Midnight on the Sunday of the week shown on the calendar. */
    weekStart: Date
    /** Tag filters selected in the sidebar (e.g. "Food"). */
    activeTags: string[]
    /** Followed-club filters selected in the sidebar. */
    activeClubIds: string[]

    nextWeek: () => void
    previousWeek: () => void
    /** Jump to the week containing `date` (used by the date-picker pop-up). */
    goToDate: (date: Date) => void
    toggleTag: (tag: string) => void
    toggleClub: (clubId: string) => void
    setActiveTags: (tags: string[]) => void
    setActiveClubIds: (clubIds: string[]) => void
    clearFilters: () => void
}

const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

/**
 * Client-only UI state. Deliberately NOT persisted: it lives in memory, so it
 * survives navigating between pages but resets on a new session (DR-3, DR-4).
 */
export const createUiStore = (now: () => Date = () => new Date()) =>
    create<UiState>()((set) => ({
        weekStart: startOfWeek(now()),
        activeTags: [],
        activeClubIds: [],

        nextWeek: () => set((s) => ({ weekStart: addWeeks(s.weekStart, 1) })),
        previousWeek: () => set((s) => ({ weekStart: addWeeks(s.weekStart, -1) })),
        goToDate: (date) => set({ weekStart: startOfWeek(date) }),
        toggleTag: (tag) => set((s) => ({ activeTags: toggle(s.activeTags, tag) })),
        toggleClub: (clubId) => set((s) => ({ activeClubIds: toggle(s.activeClubIds, clubId) })),
        setActiveTags: (tags) => set({ activeTags: [...new Set(tags)] }),
        setActiveClubIds: (clubIds) => set({ activeClubIds: [...new Set(clubIds)] }),
        clearFilters: () => set({ activeTags: [], activeClubIds: [] }),
    }))

export const useUiStore = createUiStore()
