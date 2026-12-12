/**
 * The color of each event tag, so a tag looks the same everywhere: badges, the
 * calendar cards' side stripe, the filter sidebar and the generated flyers.
 * Values are Chakra color palettes.
 */
export const TAG_PALETTES: Record<string, string> = {
    Career: 'cyan',
    Culture: 'purple',
    Dance: 'pink',
    Engineering: 'gray',
    Food: 'orange',
    Fundraiser: 'yellow',
    Performance: 'red',
    Social: 'blue',
    Sports: 'green',
    Workshop: 'teal',
}

/** The color palette for a tag; tags without one are gray. */
export function tagPalette(tag: string | undefined): string {
    return (tag && TAG_PALETTES[tag]) || 'gray'
}
