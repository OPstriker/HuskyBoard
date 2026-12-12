import { Box, HStack, Icon, Link, Text } from '@chakra-ui/react'
import type { IconType } from 'react-icons'
import {
    PiBookmarkSimple,
    PiBookmarkSimpleFill,
    PiHouse,
    PiHouseFill,
    PiMagnifyingGlass,
    PiMagnifyingGlassFill,
} from 'react-icons/pi'
import { NavLink } from 'react-router'
import { ROUTES } from '../routes/paths'
import { Tooltip } from './Tooltip'

interface NavItem {
    label: string
    tooltip: string
    to: string
    icon: IconType
    activeIcon: IconType
}

const NAV_ITEMS: NavItem[] = [
    {
        label: 'Home',
        tooltip: 'All Campus Events calendar',
        to: ROUTES.home,
        icon: PiHouse,
        activeIcon: PiHouseFill,
    },
    {
        label: 'Browse Clubs',
        tooltip: 'Search and follow clubs',
        to: ROUTES.clubs,
        icon: PiMagnifyingGlass,
        activeIcon: PiMagnifyingGlassFill,
    },
    {
        label: 'Saved Events',
        tooltip: 'Events you have saved',
        to: ROUTES.savedEvents,
        icon: PiBookmarkSimple,
        activeIcon: PiBookmarkSimpleFill,
    },
]

/** The top navigation bar shown on every page (via DefaultLayout). */
export function Navbar() {
    return (
        <Box
            as="header"
            position="sticky"
            top="0"
            zIndex="sticky"
            h="72px"
            display="flex"
            alignItems="center"
            bg="bg"
            borderBottomWidth="1px"
        >
            <nav aria-label="Main">
                <HStack as="ul" gap="1" px="4" listStyleType="none">
                    {NAV_ITEMS.map((item) => (
                        <li key={item.to}>
                            <NavItemLink item={item} />
                        </li>
                    ))}
                </HStack>
            </nav>
        </Box>
    )
}

function NavItemLink({ item }: { item: NavItem }) {
    const { label, tooltip, to, icon: OutlineIcon, activeIcon: FilledIcon } = item

    return (
        <Tooltip content={tooltip} positioning={{ placement: 'bottom' }}>
            <Link
                asChild
                display="flex"
                flexDirection="column"
                alignItems="center"
                gap="0.5"
                minW="20"
                px="3"
                py="1.5"
                rounded="md"
                color="fg.muted"
                textDecoration="none"
                _hover={{ bg: 'bg.subtle', color: 'fg', textDecoration: 'none' }}
                _currentPage={{ color: 'fg', fontWeight: 'semibold' }}
            >
                <NavLink to={to}>
                    {({ isActive }) => (
                        <>
                            <Icon boxSize="7">
                                {isActive ? (
                                    <FilledIcon aria-hidden />
                                ) : (
                                    <OutlineIcon aria-hidden />
                                )}
                            </Icon>
                            <Text as="span" fontSize="xs">
                                {label}
                            </Text>
                        </>
                    )}
                </NavLink>
            </Link>
        </Tooltip>
    )
}
