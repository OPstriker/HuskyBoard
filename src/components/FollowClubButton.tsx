import { Button, type ButtonProps } from '@chakra-ui/react'
import { PiCheck, PiPlus } from 'react-icons/pi'
import { selectIsFollowing, useStudentStore } from '../stores'
import type { Club } from '../types'
import { toaster } from '../utils/toaster'
import { Tooltip } from './Tooltip'

export interface FollowClubButtonProps {
    club: Club
    /** 'xs' next to the club name on the event page, larger on the club profile. */
    size?: ButtonProps['size']
}

/**
 * Follow / Following toggle for a club. Used on the event page and the club profile,
 * so both show the same label, state and message.
 */
export function FollowClubButton({ club, size = 'xs' }: FollowClubButtonProps) {
    const isFollowing = useStudentStore(selectIsFollowing(club.id))
    const toggleFollow = useStudentStore((s) => s.toggleFollow)

    // Shows a message so the action has a visible result.
    // The `id` makes a new message replace the old one instead of stacking up.
    const handleClick = () => {
        toggleFollow(club.id)
        toaster.create({
            id: 'club-follow',
            ...(isFollowing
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

    return (
        <Tooltip
            content={
                isFollowing
                    ? `Unfollow ${club.name}`
                    : `Follow ${club.name} to see its events in the Following filter`
            }
        >
            <Button
                size={size}
                rounded="full"
                px={size === 'xs' ? '3' : '5'}
                variant={isFollowing ? 'solid' : 'outline'}
                aria-pressed={isFollowing}
                onClick={handleClick}
            >
                {isFollowing ? <PiCheck aria-hidden /> : <PiPlus aria-hidden />}
                {isFollowing ? 'Following' : 'Follow'}
            </Button>
        </Tooltip>
    )
}
