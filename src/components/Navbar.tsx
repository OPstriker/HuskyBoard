import { Box, HStack, Icon, Link, Text } from '@chakra-ui/react'
import type { IconType } from 'react-icons'
import { IoPaw } from 'react-icons/io5'
import {
    TbBookmark,
    TbBookmarkFilled,
    TbHome,
    TbHomeFilled,
    TbSearch,
    TbSearchFilled,
} from 'react-icons/tb'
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
        icon: TbHome,
        activeIcon: TbHomeFilled,
    },
    {
        label: 'Browse Clubs',
        tooltip: 'Search and follow clubs',
        to: ROUTES.clubs,
        icon: TbSearch,
        activeIcon: TbSearchFilled,
    },
    {
        label: 'Saved Events',
        tooltip: 'Events you have saved',
        to: ROUTES.savedEvents,
        icon: TbBookmark,
        activeIcon: TbBookmarkFilled,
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
            <HStack gap="2" ps="6" pe="6" color="colorPalette.solid">
                <Icon boxSize="6">
                    <IoPaw aria-hidden />
                </Icon>
                <Text fontSize="xl" fontWeight="bold" letterSpacing="tight" color="fg">
                    HuskyBoard
                </Text>
            </HStack>

            <nav aria-label="Main">
                <HStack as="ul" gap="1" listStyleType="none">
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
                alignItems="center"
                gap="2"
                px="3.5"
                py="2"
                rounded="full"
                color="fg.muted"
                fontSize="sm"
                fontWeight="medium"
                textDecoration="none"
                _hover={{ bg: 'bg.muted', color: 'fg', textDecoration: 'none' }}
                _currentPage={{
                    bg: 'colorPalette.subtle',
                    color: 'colorPalette.fg',
                    fontWeight: 'semibold',
                }}
            >
                <NavLink to={to}>
                    {({ isActive }) => (
                        <>
                            {/* Up 1px so the icon looks centered with the word next to it */}
                            <Icon boxSize="4.5" transform="translateY(-1px)">
                                {isActive ? (
                                    <FilledIcon aria-hidden />
                                ) : (
                                    <OutlineIcon aria-hidden />
                                )}
                            </Icon>
                            {label}
                        </>
                    )}
                </NavLink>
            </Link>
        </Tooltip>
    )
}
