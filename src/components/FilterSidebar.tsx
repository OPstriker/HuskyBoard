import {
    Avatar,
    Badge,
    Box,
    Button,
    Checkbox,
    Flex,
    Heading,
    HStack,
    IconButton,
    Link,
    Separator,
    Stack,
    Text,
} from '@chakra-ui/react'
import { useId, useMemo, useState, type ReactNode } from 'react'
import { TbChevronDown, TbChevronRight } from 'react-icons/tb'
import { Link as RouterLink } from 'react-router'
import { ROUTES } from '../routes/paths'
import type { Club } from '../types'
import { tagPalette } from '../utils/tagColors'
import { Tooltip } from './Tooltip'

export interface FilterSidebarProps {
    tags: string[]
    activeTags: string[]
    followedClubs: Club[]
    activeClubIds: string[]
    onToggleTag: (tag: string) => void
    onSetActiveTags: (tags: string[]) => void
    onToggleClub: (clubId: string) => void
    onSetActiveClubIds: (clubIds: string[]) => void
    onClearFilters: () => void
}

type CheckedState = boolean | 'indeterminate'

function getGroupCheckedState(selectedCount: number, totalCount: number): CheckedState {
    if (totalCount === 0 || selectedCount === 0) return false
    if (selectedCount === totalCount) return true
    return 'indeterminate'
}

/**
 * Left sidebar on the Home page for filtering calendar events by followed clubs
 * and event tags. Each section has a parent "select all" checkbox and an arrow
 * to expand or collapse the indented individual checkboxes.
 */
export function FilterSidebar({
    tags,
    activeTags,
    followedClubs,
    activeClubIds,
    onToggleTag,
    onSetActiveTags,
    onToggleClub,
    onSetActiveClubIds,
    onClearFilters,
}: FilterSidebarProps) {
    const [followingExpanded, setFollowingExpanded] = useState(true)
    const [tagsExpanded, setTagsExpanded] = useState(true)

    const activeTagSet = useMemo(() => new Set(activeTags), [activeTags])
    const activeClubIdSet = useMemo(() => new Set(activeClubIds), [activeClubIds])

    const allFollowedClubIds = useMemo(() => followedClubs.map((club) => club.id), [followedClubs])

    const followingCheckedState = getGroupCheckedState(activeClubIds.length, followedClubs.length)
    const tagsCheckedState = getGroupCheckedState(activeTags.length, tags.length)

    const activeFilterCount = activeClubIds.length + activeTags.length

    const handleToggleAllFollowing = () => {
        if (followingCheckedState === true) {
            onSetActiveClubIds([])
        } else {
            onSetActiveClubIds(allFollowedClubIds)
        }
    }

    const handleToggleAllTags = () => {
        if (tagsCheckedState === true) {
            onSetActiveTags([])
        } else {
            onSetActiveTags(tags)
        }
    }

    return (
        <Box
            as="aside"
            aria-labelledby="filters-heading"
            w="240px"
            flexShrink="0"
            borderRightWidth="1px"
            borderColor="border"
            bg="bg"
        >
            <Box position="sticky" top="72px" maxH="calc(100vh - 72px)" overflowY="auto" p="5">
                {/* As tall as the "Clear all" button (size xs), so the list below doesn't shift when it appears */}
                <Flex justify="space-between" align="center" gap="2" mb="4" minH="8">
                    <HStack gap="2" minW="0">
                        <Heading id="filters-heading" as="h2" size="md" letterSpacing="tight">
                            Filters
                        </Heading>
                        {activeFilterCount > 0 && (
                            <Badge
                                variant="subtle"
                                rounded="full"
                                px="2"
                                aria-label={`${activeFilterCount} active ${activeFilterCount === 1 ? 'filter' : 'filters'}`}
                            >
                                {activeFilterCount}
                            </Badge>
                        )}
                    </HStack>

                    {activeFilterCount > 0 && (
                        <Tooltip content="Clear all active filters">
                            <Button
                                size="xs"
                                variant="ghost"
                                color="fg.muted"
                                px="2"
                                onClick={onClearFilters}
                            >
                                Clear all
                            </Button>
                        </Tooltip>
                    )}
                </Flex>

                <Stack gap="3">
                    <FilterGroup
                        label="Following"
                        checkedState={followingCheckedState}
                        disabled={followedClubs.length === 0}
                        expanded={followingExpanded}
                        onToggleAll={handleToggleAllFollowing}
                        onToggleExpanded={() => setFollowingExpanded((prev) => !prev)}
                        parentTooltip={
                            followedClubs.length === 0
                                ? 'Follow clubs to filter by them'
                                : followingCheckedState === true
                                  ? 'Clear all followed club filters'
                                  : 'Select all followed clubs'
                        }
                    >
                        {followedClubs.length === 0 ? (
                            <Stack gap="1.5" py="1">
                                <Text fontSize="xs" color="fg.muted" lineHeight="tall">
                                    You aren&apos;t following any clubs yet.
                                </Text>
                                <Box>
                                    <Tooltip content="Search and follow clubs">
                                        <Link
                                            asChild
                                            fontSize="xs"
                                            fontWeight="medium"
                                            color="fg"
                                            textDecoration="underline"
                                            textUnderlineOffset="3px"
                                        >
                                            <RouterLink to={ROUTES.clubs}>Browse clubs</RouterLink>
                                        </Link>
                                    </Tooltip>
                                </Box>
                            </Stack>
                        ) : (
                            <Stack
                                as="ul"
                                gap="0.5"
                                listStyleType="none"
                                aria-label="Followed club filters"
                            >
                                {followedClubs.map((club) => {
                                    const isSelected = activeClubIdSet.has(club.id)
                                    return (
                                        <Box as="li" key={club.id} minW="0">
                                            <Tooltip
                                                content={
                                                    isSelected
                                                        ? `Remove ${club.name} filter`
                                                        : `Filter by ${club.name}`
                                                }
                                            >
                                                <Box w="full" minW="0">
                                                    <Checkbox.Root
                                                        size="sm"
                                                        w="full"
                                                        minW="0"
                                                        py="1"
                                                        px="1.5"
                                                        mx="-1.5"
                                                        rounded="md"
                                                        cursor="pointer"
                                                        transition="background-color 0.15s"
                                                        _hover={{ bg: 'bg.subtle' }}
                                                        checked={isSelected}
                                                        onCheckedChange={() =>
                                                            onToggleClub(club.id)
                                                        }
                                                    >
                                                        <Checkbox.HiddenInput />
                                                        <Checkbox.Control flexShrink="0" />
                                                        <Checkbox.Label
                                                            display="flex"
                                                            alignItems="center"
                                                            gap="2"
                                                            minW="0"
                                                            flex="1"
                                                        >
                                                            <Avatar.Root
                                                                size="2xs"
                                                                variant="solid"
                                                                flexShrink="0"
                                                                aria-hidden="true"
                                                            >
                                                                <Avatar.Fallback name={club.name} />
                                                                {club.logoUrl && (
                                                                    <Avatar.Image
                                                                        src={club.logoUrl}
                                                                        alt=""
                                                                    />
                                                                )}
                                                            </Avatar.Root>
                                                            <Text
                                                                as="span"
                                                                fontSize="sm"
                                                                fontWeight="normal"
                                                                truncate
                                                            >
                                                                {club.name}
                                                            </Text>
                                                        </Checkbox.Label>
                                                    </Checkbox.Root>
                                                </Box>
                                            </Tooltip>
                                        </Box>
                                    )
                                })}
                            </Stack>
                        )}
                    </FilterGroup>

                    <Separator />

                    <FilterGroup
                        label="Tags"
                        checkedState={tagsCheckedState}
                        disabled={tags.length === 0}
                        expanded={tagsExpanded}
                        onToggleAll={handleToggleAllTags}
                        onToggleExpanded={() => setTagsExpanded((prev) => !prev)}
                        parentTooltip={
                            tagsCheckedState === true ? 'Clear all tag filters' : 'Select all tags'
                        }
                    >
                        <Stack as="ul" gap="0.5" listStyleType="none" aria-label="Tag filters">
                            {tags.map((tag) => {
                                const isSelected = activeTagSet.has(tag)
                                return (
                                    <Box as="li" key={tag} minW="0">
                                        <Tooltip
                                            content={
                                                isSelected
                                                    ? `Remove ${tag} filter`
                                                    : `Filter by ${tag}`
                                            }
                                        >
                                            <Box w="full" minW="0">
                                                <Checkbox.Root
                                                    size="sm"
                                                    w="full"
                                                    minW="0"
                                                    py="1"
                                                    px="1.5"
                                                    mx="-1.5"
                                                    rounded="md"
                                                    cursor="pointer"
                                                    transition="background-color 0.15s"
                                                    _hover={{ bg: 'bg.subtle' }}
                                                    checked={isSelected}
                                                    onCheckedChange={() => onToggleTag(tag)}
                                                >
                                                    <Checkbox.HiddenInput />
                                                    <Checkbox.Control flexShrink="0" />
                                                    <Checkbox.Label
                                                        display="flex"
                                                        alignItems="center"
                                                        gap="2"
                                                        minW="0"
                                                        flex="1"
                                                    >
                                                        <Box
                                                            aria-hidden="true"
                                                            boxSize="2"
                                                            flexShrink="0"
                                                            rounded="full"
                                                            bg={`${tagPalette(tag)}.solid`}
                                                        />
                                                        <Text
                                                            as="span"
                                                            fontSize="sm"
                                                            fontWeight="normal"
                                                            truncate
                                                        >
                                                            {tag}
                                                        </Text>
                                                    </Checkbox.Label>
                                                </Checkbox.Root>
                                            </Box>
                                        </Tooltip>
                                    </Box>
                                )
                            })}
                        </Stack>
                    </FilterGroup>
                </Stack>
            </Box>
        </Box>
    )
}

interface FilterGroupProps {
    label: string
    checkedState: CheckedState
    disabled: boolean
    expanded: boolean
    parentTooltip: string
    onToggleAll: () => void
    onToggleExpanded: () => void
    children: ReactNode
}

function FilterGroup({
    label,
    checkedState,
    disabled,
    expanded,
    parentTooltip,
    onToggleAll,
    onToggleExpanded,
    children,
}: FilterGroupProps) {
    const contentId = useId()

    return (
        <Box>
            <Flex align="center" justify="space-between" gap="1">
                <Tooltip content={parentTooltip}>
                    <Box flex="1" minW="0">
                        <Checkbox.Root
                            size="sm"
                            w="full"
                            minW="0"
                            py="1"
                            px="1.5"
                            mx="-1.5"
                            rounded="md"
                            cursor={disabled ? 'not-allowed' : 'pointer'}
                            transition="background-color 0.15s"
                            _hover={disabled ? undefined : { bg: 'bg.subtle' }}
                            checked={checkedState}
                            disabled={disabled}
                            onCheckedChange={onToggleAll}
                        >
                            <Checkbox.HiddenInput
                                aria-checked={
                                    checkedState === 'indeterminate' ? 'mixed' : undefined
                                }
                            />
                            <Checkbox.Control flexShrink="0" />
                            <Checkbox.Label minW="0" flex="1">
                                <Text as="span" fontSize="sm" fontWeight="semibold" truncate>
                                    {label}
                                </Text>
                            </Checkbox.Label>
                        </Checkbox.Root>
                    </Box>
                </Tooltip>

                <Tooltip content={expanded ? `Collapse ${label}` : `Expand ${label}`}>
                    <IconButton
                        size="2xs"
                        variant="ghost"
                        color="fg.muted"
                        flexShrink="0"
                        aria-label={
                            expanded ? `Collapse ${label} filters` : `Expand ${label} filters`
                        }
                        aria-expanded={expanded}
                        aria-controls={contentId}
                        onClick={onToggleExpanded}
                    >
                        {expanded ? <TbChevronDown aria-hidden /> : <TbChevronRight aria-hidden />}
                    </IconButton>
                </Tooltip>
            </Flex>

            {expanded && (
                <Box id={contentId} ps="6" pt="1">
                    {children}
                </Box>
            )}
        </Box>
    )
}
