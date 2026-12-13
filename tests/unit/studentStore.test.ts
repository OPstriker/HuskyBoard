// DR-1 and DR-2 test the StudentStore.
import {
    createStudentStore,
    sortSavedNewestFirst,
    STUDENT_STORAGE_KEY,
} from '../../src/stores/studentStore'

/** Simulates closing the tab and reopening the app: a brand-new store over the same localStorage. */
const newSession = () => createStudentStore()

const storedStudent = () => JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY) ?? 'null')?.state

beforeEach(() => localStorage.clear())

describe('StudentStore persistence', () => {
    it('DR-1: saving an event writes it to localStorage', () => {
        const store = newSession()
        store.getState().toggleSaved('hwachae')

        expect(store.getState().savedEvents.map((s) => s.eventId)).toEqual(['hwachae'])
        expect(storedStudent().savedEvents).toEqual([
            expect.objectContaining({ eventId: 'hwachae' }),
        ])
    })

    it('DR-1: saved events are restored from localStorage on reload', () => {
        newSession().getState().toggleSaved('hwachae')

        const second = newSession()
        expect(second.getState().savedEvents.map((s) => s.eventId)).toEqual(['hwachae'])
    })

    it('DR-1: unsaving an event removes it from localStorage', () => {
        const store = newSession()
        store.getState().toggleSaved('hwachae')
        store.getState().toggleSaved('hwachae')

        expect(store.getState().savedEvents).toEqual([])
        expect(storedStudent().savedEvents).toEqual([])
    })

    it('DR-2: following a club writes it to localStorage', () => {
        const store = newSession()
        store.getState().toggleFollow('kasa')

        expect(store.getState().followedClubIds).toEqual(['kasa'])
        expect(storedStudent().followedClubIds).toEqual(['kasa'])
    })

    it('DR-2: followed clubs are restored from localStorage on reload', () => {
        newSession().getState().toggleFollow('kasa')

        const second = newSession()
        expect(second.getState().followedClubIds).toEqual(['kasa'])
    })

    it('DR-2: unfollowing a club removes it from localStorage', () => {
        const store = newSession()
        store.getState().toggleFollow('kasa')
        store.getState().toggleFollow('kasa')

        expect(storedStudent().followedClubIds).toEqual([])
    })

    it('starts empty when nothing has been stored', () => {
        const store = newSession()
        expect(store.getState().savedEvents).toEqual([])
        expect(store.getState().followedClubIds).toEqual([])
    })

    it('starts empty when localStorage holds corrupt data', () => {
        localStorage.setItem(STUDENT_STORAGE_KEY, '{not json')
        const store = newSession()
        expect(store.getState().savedEvents).toEqual([])
        expect(store.getState().followedClubIds).toEqual([])
    })
})

describe('sortSavedNewestFirst', () => {
    it('orders saved events by most recently saved', () => {
        const sorted = sortSavedNewestFirst([
            { eventId: 'a', savedAt: '2026-12-01T10:00:00.000Z' },
            { eventId: 'b', savedAt: '2026-12-02T10:00:00.000Z' },
        ])
        expect(sorted.map((s) => s.eventId)).toEqual(['b', 'a'])
    })
})
