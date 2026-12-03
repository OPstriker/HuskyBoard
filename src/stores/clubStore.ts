import { create } from 'zustand'
import clubsSeed from '../data/clubs.json'
import type { Club } from '../types'

export interface ClubState {
    clubs: Club[]
}

/** All Northeastern clubs, seeded from src/data/clubs.json. */
export const createClubStore = (clubs: Club[] = clubsSeed) =>
    create<ClubState>()(() => ({ clubs }))

export const useClubStore = createClubStore()

/** Selector: the club with the given id, or undefined. */
export const selectClubById = (id: string | undefined) => (state: ClubState) =>
    state.clubs.find((c) => c.id === id)
