import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { SavedEvent, Student } from '../types'

export const STUDENT_STORAGE_KEY = 'huskyboard-student'

export interface StudentState extends Student {
    toggleSaved: (eventId: string) => void
    toggleFollow: (clubId: string) => void
}

/**
 * The student's saved events and followed clubs. Persisted to localStorage with
 * Zustand's persist middleware, so they survive across sessions (DR-1, DR-2).
 */
export const createStudentStore = (now: () => Date = () => new Date()) =>
    create<StudentState>()(
        persist(
            (set) => ({
                savedEvents: [],
                followedClubIds: [],

                toggleSaved: (eventId) =>
                    set((s) => ({
                        savedEvents: s.savedEvents.some((saved) => saved.eventId === eventId)
                            ? s.savedEvents.filter((saved) => saved.eventId !== eventId)
                            : [...s.savedEvents, { eventId, savedAt: now().toISOString() }],
                    })),

                toggleFollow: (clubId) =>
                    set((s) => ({
                        followedClubIds: s.followedClubIds.includes(clubId)
                            ? s.followedClubIds.filter((id) => id !== clubId)
                            : [...s.followedClubIds, clubId],
                    })),
            }),
            {
                name: STUDENT_STORAGE_KEY,
                storage: createJSONStorage(() => localStorage),
                // Only persist data, not the action functions.
                partialize: (s): Student => ({
                    savedEvents: s.savedEvents,
                    followedClubIds: s.followedClubIds,
                }),
            },
        ),
    )

export const useStudentStore = createStudentStore()

export const selectIsSaved = (eventId: string) => (state: StudentState) =>
    state.savedEvents.some((s) => s.eventId === eventId)

export const selectIsFollowing = (clubId: string) => (state: StudentState) =>
    state.followedClubIds.includes(clubId)

/** Saved events, most recently saved first (Saved Events page order). */
export function sortSavedNewestFirst(savedEvents: SavedEvent[]): SavedEvent[] {
    return [...savedEvents].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}
