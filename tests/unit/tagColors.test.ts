import eventsSeed from '../../src/data/events.json'
import { TAG_PALETTES, tagPalette } from '../../src/utils/tagColors'

describe('tag colors', () => {
    it('gives every tag in the seed data its own color', () => {
        const tags = new Set(eventsSeed.flatMap((event) => event.tags))
        for (const tag of tags) {
            expect(TAG_PALETTES[tag], `${tag} has no color in TAG_PALETTES`).toBeDefined()
        }
    })

    it('uses a different color for each tag', () => {
        const palettes = Object.values(TAG_PALETTES)
        expect(new Set(palettes).size).toBe(palettes.length)
    })

    it('falls back to gray for unknown or missing tags', () => {
        expect(tagPalette('Not a tag')).toBe('gray')
        expect(tagPalette(undefined)).toBe('gray')
    })
})
