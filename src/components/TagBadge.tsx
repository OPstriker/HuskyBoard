import { Badge } from '@chakra-ui/react'
import { tagPalette } from '../utils/tagColors'

export interface TagBadgeProps {
    tag: string
    size?: 'sm' | 'md' | 'lg'
}

/** An event tag as a colored pill. Each tag always gets the same color. */
export function TagBadge({ tag, size = 'sm' }: TagBadgeProps) {
    return (
        <Badge
            colorPalette={tagPalette(tag)}
            variant="subtle"
            size={size}
            rounded="full"
            px={size === 'sm' ? '2' : '3'}
            fontWeight="medium"
        >
            {tag}
        </Badge>
    )
}
