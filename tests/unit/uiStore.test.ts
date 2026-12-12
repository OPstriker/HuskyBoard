// The UI store backs DR-3 (filters) and DR-4 (selected week). Persisting across page
// navigation (but not sessions) is checked end-to-end in e2e/persistence.spec.ts;
// these tests cover the store's behavior and that it never touches storage.
import { createUiStore } from '../../src/stores/uiStore'

// Wednesday, Dec 2 2026 -> week starts Sunday, Nov 29 2026.
const wednesday = new Date(2026, 11, 2, 15, 30)
const makeStore = () => createUiStore(() => wednesday)

beforeEach(() => localStorage.clear())

describe('UiStore week navigation', () => {
    it('starts on the Sunday of the current week', () => {
        expect(makeStore().getState().weekStart).toEqual(new Date(2026, 10, 29))
    })

    it('moves forward and back one week at a time', () => {
        const store = makeStore()
        store.getState().nextWeek()
        expect(store.getState().weekStart).toEqual(new Date(2026, 11, 6))
        store.getState().previousWeek()
        store.getState().previousWeek()
        expect(store.getState().weekStart).toEqual(new Date(2026, 10, 22))
    })

    it('jumps to the week containing a picked date, across months and years', () => {
        const store = makeStore()
        store.getState().goToDate(new Date(2027, 0, 1)) // Friday
        expect(store.getState().weekStart).toEqual(new Date(2026, 11, 27))
    })
})

describe('UiStore filters', () => {
    it('toggles tags and clubs on and off', () => {
        const store = makeStore()
        store.getState().toggleTag('Food')
        store.getState().toggleTag('Culture')
        store.getState().toggleClub('kasa')
        expect(store.getState().activeTags).toEqual(['Food', 'Culture'])
        expect(store.getState().activeClubIds).toEqual(['kasa'])

        store.getState().toggleTag('Food')
        expect(store.getState().activeTags).toEqual(['Culture'])
    })

    it('sets tag and club filter lists directly and deduplicates', () => {
        const store = makeStore()
        store.getState().setActiveTags(['Food', 'Culture', 'Food'])
        store.getState().setActiveClubIds(['kasa', 'nuts', 'kasa'])
        expect(store.getState().activeTags).toEqual(['Food', 'Culture'])
        expect(store.getState().activeClubIds).toEqual(['kasa', 'nuts'])

        store.getState().setActiveTags([])
        store.getState().setActiveClubIds([])
        expect(store.getState().activeTags).toEqual([])
        expect(store.getState().activeClubIds).toEqual([])
    })

    it('clears all filters', () => {
        const store = makeStore()
        store.getState().toggleTag('Food')
        store.getState().toggleClub('kasa')
        store.getState().clearFilters()
        expect(store.getState().activeTags).toEqual([])
        expect(store.getState().activeClubIds).toEqual([])
    })
})

describe('UiStore is session-only (DR-3, DR-4)', () => {
    it('does not write filters or the selected week to storage', () => {
        const store = makeStore()
        store.getState().toggleTag('Food')
        store.getState().nextWeek()
        expect(localStorage.length).toBe(0)
        expect(sessionStorage.length).toBe(0)
    })

    it('a new session starts with no filters on the current week', () => {
        const first = makeStore()
        first.getState().toggleTag('Food')
        first.getState().nextWeek()

        const second = makeStore()
        expect(second.getState().activeTags).toEqual([])
        expect(second.getState().weekStart).toEqual(new Date(2026, 10, 29))
    })
})
