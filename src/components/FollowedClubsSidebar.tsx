import { Avatar, Badge, Box, Flex, Heading, IconButton, Link, Stack, Text } from '@chakra-ui/react'
import { PiX } from 'react-icons/pi'
import { Link as RouterLink } from 'react-router'
import { clubPath } from '../routes/paths'
import type { Club } from '../types'
import { Tooltip } from './Tooltip'

export interface FollowedClubsSidebarProps {
    followedClubs: Club[]
    onUnfollow: (club: Club) => void
}

/**
 * Sidebar showing the clubs the student currently follows, with quick links
 * to each club's profile and an unfollow action.
 */
export function FollowedClubsSidebar({ followedClubs, onUnfollow }: FollowedClubsSidebarProps) {
    return (
        <Box
            as="aside"
            aria-labelledby="followed-clubs-heading"
            rounded="xl"
            borderWidth="1px"
            borderColor="border"
            bg="bg"
            p="5"
            position={{ lg: 'sticky' }}
            top={{ lg: '24' }}
        >
            <Flex justify="space-between" align="center" gap="2" mb="4">
                <Heading id="followed-clubs-heading" as="h2" size="md" letterSpacing="tight">
                    Followed Clubs
                </Heading>
                <Badge
                    variant="subtle"
                    rounded="full"
                    px="2.5"
                    aria-label={`${followedClubs.length} followed ${followedClubs.length === 1 ? 'club' : 'clubs'}`}
                >
                    {followedClubs.length}
                </Badge>
            </Flex>

            {followedClubs.length === 0 ? (
                <Text fontSize="sm" color="fg.muted" lineHeight="tall">
                    You aren&apos;t following any clubs yet. Follow a club to keep it here for quick
                    access.
                </Text>
            ) : (
                <Stack
                    as="ul"
                    gap="1.5"
                    listStyleType="none"
                    aria-labelledby="followed-clubs-heading"
                >
                    {followedClubs.map((club) => (
                        <Flex
                            as="li"
                            key={club.id}
                            align="center"
                            justify="space-between"
                            gap="2"
                            rounded="md"
                            p="1.5"
                            mx="-1.5"
                            transition="background-color 0.15s"
                            _hover={{ bg: 'bg.subtle' }}
                        >
                            <Tooltip content={`View ${club.name}'s profile`}>
                                <Link
                                    asChild
                                    display="flex"
                                    alignItems="center"
                                    gap="2.5"
                                    minW="0"
                                    flex="1"
                                    rounded="md"
                                    color="fg"
                                    textDecoration="none"
                                    _hover={{ textDecoration: 'none' }}
                                    _focusVisible={{
                                        outline: '2px solid',
                                        outlineColor: 'focusRing',
                                        outlineOffset: '2px',
                                    }}
                                >
                                    <RouterLink to={clubPath(club.id)}>
                                        <Avatar.Root
                                            size="xs"
                                            variant="solid"
                                            flexShrink="0"
                                            aria-hidden="true"
                                        >
                                            <Avatar.Fallback name={club.name} />
                                            {club.logoUrl && (
                                                <Avatar.Image src={club.logoUrl} alt="" />
                                            )}
                                        </Avatar.Root>
                                        <Text fontSize="sm" fontWeight="medium" truncate>
                                            {club.name}
                                        </Text>
                                    </RouterLink>
                                </Link>
                            </Tooltip>

                            <Tooltip content={`Unfollow ${club.name}`}>
                                <IconButton
                                    size="2xs"
                                    variant="ghost"
                                    color="fg.muted"
                                    flexShrink="0"
                                    aria-label={`Unfollow ${club.name}`}
                                    onClick={() => onUnfollow(club)}
                                >
                                    <PiX aria-hidden />
                                </IconButton>
                            </Tooltip>
                        </Flex>
                    ))}
                </Stack>
            )}
        </Box>
    )
}
