import { Toaster as ChakraToaster, Icon, Portal, Stack, Toast } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { PiCheckCircleFill, PiInfoFill, PiWarningCircleFill } from 'react-icons/pi'
import { toaster } from '../utils/toaster'

/** The icon and its color for each kind of message. */
const TOAST_ICONS: Record<string, { icon: ReactNode; color: string }> = {
    success: { icon: <PiCheckCircleFill />, color: 'green.500' },
    info: { icon: <PiInfoFill />, color: 'blue.500' },
    warning: { icon: <PiWarningCircleFill />, color: 'orange.500' },
    error: { icon: <PiWarningCircleFill />, color: 'red.500' },
}

/** Displays the messages created with `toaster.create(...)`. Rendered once, in DefaultLayout. */
export function Toaster() {
    return (
        <Portal>
            <ChakraToaster toaster={toaster}>
                {(toast) => {
                    const icon = TOAST_ICONS[toast.type ?? 'info'] ?? TOAST_ICONS.info
                    return (
                        <Toast.Root
                            width="sm"
                            bg="bg.panel"
                            color="fg"
                            borderWidth="1px"
                            borderColor="border"
                            rounded="2xl"
                            shadow="lg"
                        >
                            <Icon boxSize="5" color={icon.color} flexShrink="0" mt="0.5">
                                {icon.icon}
                            </Icon>
                            <Stack gap="0.5" flex="1" minW="0">
                                {toast.title && (
                                    <Toast.Title fontWeight="semibold">{toast.title}</Toast.Title>
                                )}
                                {toast.description && (
                                    <Toast.Description display="block" color="fg.muted" opacity="1">
                                        {toast.description}
                                    </Toast.Description>
                                )}
                            </Stack>
                            <Toast.CloseTrigger aria-label="Dismiss message" rounded="full" />
                        </Toast.Root>
                    )
                }}
            </ChakraToaster>
        </Portal>
    )
}
