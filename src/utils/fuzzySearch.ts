// Gemini 4 Neon's fuzzy search
import type { Club } from '../types'

function normalize(text: string): string {
    return text
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}

function tokenize(text: string): string[] {
    return normalize(text)
        .split(/[^a-z0-9]+/)
        .filter(Boolean)
}

function getAcronym(words: string[]): string {
    return words.map((w) => w[0]).join('')
}

export function damerauLevenshtein(a: string, b: string): number {
    const m = a.length
    const n = b.length
    if (m === 0) return n
    if (n === 0) return m

    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))

    for (let i = 0; i <= m; i++) dp[i][0] = i
    for (let j = 0; j <= n; j++) dp[0][j] = j

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1, // deletion
                dp[i][j - 1] + 1, // insertion
                dp[i - 1][j - 1] + cost, // substitution
            )
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1) // transposition
            }
        }
    }

    return dp[m][n]
}

function subsequenceScore(query: string, target: string): number {
    if (query.length === 0 || query.length > target.length) return 0

    let qi = 0
    let firstMatch = -1
    let lastMatch = -1
    let consecutive = 0

    for (let ti = 0; ti < target.length && qi < query.length; ti++) {
        if (target[ti] === query[qi]) {
            if (firstMatch === -1) firstMatch = ti
            if (lastMatch === ti - 1) consecutive++
            lastMatch = ti
            qi++
        }
    }

    if (qi < query.length) return 0

    const span = lastMatch - firstMatch + 1
    const density = query.length / span
    if (query.length >= 3 && density < 0.45) return 0

    const consecutiveBonus = consecutive / query.length
    return 0.4 * density + 0.6 * consecutiveBonus
}

function maxEditDistance(tokenLength: number, strict: boolean): number {
    if (tokenLength <= 2) return 0
    if (tokenLength === 3) return strict ? 0 : 1
    if (tokenLength <= 6) return 1
    return 2
}

function scoreTokenAgainstWords(
    token: string,
    words: string[],
    allowSubsequence: boolean,
    strictLengthThree: boolean,
): number {
    let best = 0
    const maxDist = maxEditDistance(token.length, strictLengthThree)

    for (const word of words) {
        if (word === token) {
            return 100
        }
        if (word.startsWith(token)) {
            best = Math.max(best, 85 + (token.length / word.length) * 10)
            continue
        }
        if (token.length >= 2 && word.includes(token)) {
            best = Math.max(best, 70 + (token.length / word.length) * 10)
            continue
        }

        if (maxDist > 0) {
            // Check full word edit distance
            const fullDist = damerauLevenshtein(token, word)
            if (fullDist <= maxDist && (token.length > 3 || token[0] === word[0])) {
                best = Math.max(best, 55 - fullDist * 15)
            }

            // Check prefix edit distance so mid-word typos still match while typing
            if (word.length > token.length) {
                const prefixSlice = word.slice(0, Math.min(word.length, token.length + 1))
                const prefixDist = damerauLevenshtein(token, prefixSlice)
                if (prefixDist <= maxDist && (token.length > 3 || token[0] === word[0])) {
                    best = Math.max(best, 50 - prefixDist * 15)
                }
            }
        }

        if (allowSubsequence && token.length >= 3) {
            const sub = subsequenceScore(token, word)
            if (sub > 0) {
                best = Math.max(best, 35 + sub * 20)
            }
        }
    }

    return best
}

/**
 * Compute a fuzzy relevance score for `club` against `rawQuery`.
 * Higher scores indicate stronger matches; 0 means no match.
 */
export function scoreClubMatch(club: Club, rawQuery: string): number {
    const query = normalize(rawQuery)
    if (!query) return 1

    const name = normalize(club.name)
    const id = normalize(club.id)
    const description = normalize(club.description)

    const nameWords = tokenize(club.name)
    const idWords = tokenize(club.id)
    const descWords = tokenize(club.description)
    const acronym = getAcronym(nameWords)

    // Whole-query phrase bonuses
    let bonus = 0
    if (name === query || id === query) {
        bonus = 300
    } else if (name.startsWith(query) || id.startsWith(query)) {
        bonus = 220
    } else if (acronym === query && query.length >= 2) {
        bonus = 200
    } else if (name.includes(query)) {
        bonus = 160
    } else if (acronym.startsWith(query) && query.length >= 2) {
        bonus = 140
    } else if (description.includes(query)) {
        bonus = 80
    }

    const queryTokens = tokenize(query)
    if (queryTokens.length === 0) return bonus

    // Every query token must match somewhere in the club's name, id, acronym, or description.
    let tokenTotal = 0
    for (const token of queryTokens) {
        let tokenBest = 0

        if (acronym === token && token.length >= 2) {
            tokenBest = Math.max(tokenBest, 95)
        } else if (acronym.startsWith(token) && token.length >= 2) {
            tokenBest = Math.max(tokenBest, 80)
        }

        const nameScore = scoreTokenAgainstWords(token, nameWords, true, false)
        const idScore = scoreTokenAgainstWords(token, idWords, true, false) * 0.95
        const descScore = scoreTokenAgainstWords(token, descWords, false, true) * 0.5

        tokenBest = Math.max(tokenBest, nameScore, idScore, descScore)

        // Also allow compact subsequence against the full compacted name (e.g. "tabletennis")
        if (tokenBest === 0 && token.length >= 3) {
            const compactName = nameWords.join('')
            const sub = subsequenceScore(token, compactName)
            if (sub > 0.5) {
                tokenBest = 30 + sub * 20
            }
        }

        if (tokenBest === 0) {
            return 0
        }

        tokenTotal += tokenBest
    }

    return bonus + tokenTotal / queryTokens.length
}

/**
 * Filter and rank clubs using fuzzy matching across name, id, acronym, and description.
 * Returns all clubs in their original order when the query is blank.
 */
export function fuzzySearchClubs(clubs: Club[], query: string): Club[] {
    if (!query.trim()) {
        return clubs
    }

    return clubs
        .map((club, index) => ({ club, index, score: scoreClubMatch(club, query) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map((entry) => entry.club)
}
