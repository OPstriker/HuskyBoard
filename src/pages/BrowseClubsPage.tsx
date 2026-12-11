import {
    Box,
    Button,
    Center,
    Grid,
    Heading,
    Icon,
    IconButton,
    Input,
    Stack,
    Text,
    VisuallyHidden,
} from '@chakra-ui/react'
import { useId, useMemo, useRef, useState } from 'react'
import { PiMagnifyingGlass, PiX } from 'react-icons/pi'
import { ClubCard } from '../components/ClubCard'
import { FollowedClubsSidebar } from '../components/FollowedClubsSidebar'
import { Tooltip } from '../components/Tooltip'
import { useClubStore, useStudentStore } from '../stores'
import type { Club } from '../types'
import { fuzzySearchClubs } from '../utils/fuzzySearch'
import { toaster } from '../utils/toaster'

/**
 * Browse / Search Clubs page: sidebar listing the student's followed clubs,
 * fuzzy search across all clubs, and accessible club cards with Follow toggles.
 */
export function BrowseClubsPage() {
    const clubs = useClubStore((s) => s.clubs)
    const followedClubIds = useStudentStore((s) => s.followedClubIds)
    const toggleFollow = useStudentStore((s) => s.toggleFollow)

    const [query, setQuery] = useState('')
    const searchInputId = useId()
    const searchInputRef = useRef<HTMLInputElement>(null)

    const followedClubIdSet = useMemo(() => new Set(followedClubIds), [followedClubIds])

    const followedClubs = useMemo(() => {
        const clubById = new Map(clubs.map((club) => [club.id, club]))
        return followedClubIds
            .map((id) => clubById.get(id))
            .filter((club): club is Club => club !== undefined)
    }, [clubs, followedClubIds])

    const filteredClubs = useMemo(() => fuzzySearchClubs(clubs, query), [clubs, query])

    const trimmedQuery = query.trim()

    const handleToggleFollow = (club: Club) => {
        const wasFollowing = followedClubIdSet.has(club.id)
        toggleFollow(club.id)
        toaster.create({
            id: 'club-follow',
            ...(wasFollowing
                ? {
                      type: 'info',
                      title: `Unfollowed ${club.name}`,
                      description: 'Their events are no longer in your Following filter.',
                  }
                : {
                      type: 'success',
                      title: `Following ${club.name}`,
                      description: 'Their events now show up under Following on the calendar.',
                  }),
        })
    }

    const handleClearSearch = () => {
        setQuery('')
        searchInputRef.current?.focus()
    }

    const resultSummary = trimmedQuery
        ? filteredClubs.length === 0
            ? `No clubs found matching "${trimmedQuery}"`
            : `Showing ${filteredClubs.length} of ${clubs.length} ${clubs.length === 1 ? 'club' : 'clubs'} matching "${trimmedQuery}"`
        : `Showing all ${clubs.length} ${clubs.length === 1 ? 'club' : 'clubs'}`

    return (
        <Stack gap="6">
            <Stack gap="1">
                <Heading as="h1" size="2xl">
                    Browse Clubs
                </Heading>
                <Text color="fg.muted">
                    Search Northeastern student organizations and follow clubs to track their
                    events.
                </Text>
            </Stack>

            <Grid
                templateColumns={{ base: '1fr', lg: '280px minmax(0, 1fr)' }}
                gap="6"
                alignItems="start"
            >
                <FollowedClubsSidebar
                    followedClubs={followedClubs}
                    onUnfollow={handleToggleFollow}
                />

                <Stack gap="4" minW="0">
                    <Box role="search" aria-label="Search clubs">
                        <VisuallyHidden asChild>
                            <label htmlFor={searchInputId}>Search clubs</label>
                        </VisuallyHidden>

                        <Box position="relative">
                            <Center
                                position="absolute"
                                left="3.5"
                                top="0"
                                bottom="0"
                                pointerEvents="none"
                                color="fg.muted"
                                zIndex="1"
                            >
                                <Icon boxSize="4.5">
                                    <PiMagnifyingGlass aria-hidden />
                                </Icon>
                            </Center>

                            <Input
                                ref={searchInputRef}
                                id={searchInputId}
                                role="searchbox"
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape' && query) {
                                        e.preventDefault()
                                        setQuery('')
                                    }
                                }}
                                placeholder="Search clubs by name, acronym, or interest..."
                                autoComplete="off"
                                size="lg"
                                rounded="xl"
                                ps="10"
                                pe={query ? '11' : '4'}
                                bg="bg"
                                aria-label="Search clubs"
                            />

                            {query && (
                                <Center position="absolute" right="2" top="0" bottom="0" zIndex="1">
                                    <Tooltip content="Clear search">
                                        <IconButton
                                            size="sm"
                                            variant="ghost"
                                            rounded="full"
                                            color="fg.muted"
                                            aria-label="Clear search"
                                            onClick={handleClearSearch}
                                        >
                                            <PiX aria-hidden />
                                        </IconButton>
                                    </Tooltip>
                                </Center>
                            )}
                        </Box>
                    </Box>

                    <Text
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                        fontSize="sm"
                        color="fg.muted"
                    >
                        {resultSummary}
                    </Text>

                    <Box as="section" aria-labelledby="club-directory-heading">
                        <VisuallyHidden asChild>
                            <Heading id="club-directory-heading" as="h2">
                                Club Directory
                            </Heading>
                        </VisuallyHidden>

                        {filteredClubs.length === 0 ? (
                            <Stack
                                align="center"
                                justify="center"
                                gap="3"
                                py="12"
                                px="6"
                                rounded="xl"
                                borderWidth="1px"
                                borderStyle="dashed"
                                borderColor="border"
                                bg="bg.subtle"
                                textAlign="center"
                            >
                                <Text fontWeight="semibold">
                                    No clubs matched &ldquo;{trimmedQuery}&rdquo;
                                </Text>
                                <Text fontSize="sm" color="fg.muted" maxW="md">
                                    Try checking your spelling or searching for a broader keyword
                                    like dance, food, or consulting.
                                </Text>
                                <Tooltip content="Reset search to show all clubs">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        rounded="full"
                                        onClick={handleClearSearch}
                                    >
                                        Show all clubs
                                    </Button>
                                </Tooltip>
                            </Stack>
                        ) : (
                            <Stack as="ul" listStyleType="none" aria-label="Clubs" gap="4">
                                {filteredClubs.map((club) => (
                                    <Box as="li" key={club.id} minW="0">
                                        <ClubCard
                                            club={club}
                                            isFollowing={followedClubIdSet.has(club.id)}
                                            onToggleFollow={() => handleToggleFollow(club)}
                                        />
                                    </Box>
                                ))}
                            </Stack>
                        )}
                    </Box>
                </Stack>
            </Grid>
        </Stack>
    )
}
