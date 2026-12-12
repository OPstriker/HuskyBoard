import { Avatar, Box, Button, Flex, Heading, HStack, Link, Text } from '@chakra-ui/react'
import { TbCheck, TbPlus } from 'react-icons/tb'
import { Link as RouterLink } from 'react-router'
import { clubPath } from '../routes/paths'
import type { Club } from '../types'
import { Tooltip } from './Tooltip'

export interface ClubCardProps {
    club: Club
    isFollowing: boolean
    onToggleFollow: () => void
}

/**
 * Displays a single club's profile picture, name, short description, and
 * Follow/Following toggle. Clicking the card opens the club's profile page.
 */
export function ClubCard({ club, isFollowing, onToggleFollow }: ClubCardProps) {
    return (
        <Flex
            as="article"
            aria-label={club.name}
            direction="column"
            gap="3"
            p="5"
            h="full"
            position="relative"
            rounded="xl"
            borderWidth="1px"
            borderColor="border"
            bg="bg"
            transition="background-color 0.15s, border-color 0.15s, box-shadow 0.15s"
            _hover={{ bg: 'bg.subtle', borderColor: 'border.emphasized' }}
            _focusWithin={{ borderColor: 'border.emphasized' }}
        >
            <Flex align="start" justify="space-between" gap="3">
                <HStack align="center" gap="3" minW="0" flex="1">
                    <Avatar.Root size="lg" variant="solid" flexShrink="0">
                        <Avatar.Fallback name={club.name} aria-hidden="true" />
                        {club.logoUrl && (
                            <Avatar.Image src={club.logoUrl} alt={`${club.name} profile picture`} />
                        )}
                    </Avatar.Root>

                    <Heading as="h3" size="md" lineHeight="short" minW="0">
                        <Tooltip content={`View ${club.name}'s profile`}>
                            <Link
                                asChild
                                color="fg"
                                textDecoration="none"
                                _hover={{ textDecoration: 'underline' }}
                                _focusVisible={{
                                    outline: '2px solid',
                                    outlineColor: 'focusRing',
                                    outlineOffset: '2px',
                                    rounded: 'sm',
                                }}
                                _after={{
                                    content: '""',
                                    position: 'absolute',
                                    inset: '0',
                                }}
                            >
                                <RouterLink to={clubPath(club.id)}>{club.name}</RouterLink>
                            </Link>
                        </Tooltip>
                    </Heading>
                </HStack>

                <Box position="relative" zIndex="1" flexShrink="0">
                    <Tooltip
                        content={
                            isFollowing
                                ? `Unfollow ${club.name}`
                                : `Follow ${club.name} to see its events in the Following filter`
                        }
                    >
                        <Button
                            size="xs"
                            rounded="full"
                            px="3"
                            variant={isFollowing ? 'solid' : 'outline'}
                            aria-pressed={isFollowing}
                            aria-label={
                                isFollowing ? `Unfollow ${club.name}` : `Follow ${club.name}`
                            }
                            onClick={onToggleFollow}
                        >
                            {isFollowing ? <TbCheck aria-hidden /> : <TbPlus aria-hidden />}
                            {isFollowing ? 'Following' : 'Follow'}
                        </Button>
                    </Tooltip>
                </Box>
            </Flex>

            <Text fontSize="sm" color="fg.muted" lineHeight="tall" lineClamp="3">
                {club.description}
            </Text>
        </Flex>
    )
}
