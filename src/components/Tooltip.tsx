import { Tooltip as ChakraTooltip, Portal } from '@chakra-ui/react'
import type { ReactNode } from 'react'

export interface TooltipProps extends ChakraTooltip.RootProps {
    /** Text shown when the user hovers over or focuses the child. */
    content: ReactNode
    /** One element that accepts a ref, such as a button or a link. */
    children: ReactNode
}

/**
 * Wraps any clickable element with a tooltip (IR-1).
 *
 *   <Tooltip content="Save this event"><Button>Save</Button></Tooltip>
 */
export function Tooltip({ content, children, ...rootProps }: TooltipProps) {
    return (
        <ChakraTooltip.Root openDelay={300} closeDelay={100} {...rootProps}>
            <ChakraTooltip.Trigger asChild>{children}</ChakraTooltip.Trigger>
            <Portal>
                <ChakraTooltip.Positioner>
                    <ChakraTooltip.Content>{content}</ChakraTooltip.Content>
                </ChakraTooltip.Positioner>
            </Portal>
        </ChakraTooltip.Root>
    )
}
