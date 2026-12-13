import type { RouteObject } from 'react-router'
import { DefaultLayout } from '../layouts/DefaultLayout'
import { BrowseClubsPage } from '../pages/BrowseClubsPage'
import { ClubProfilePage } from '../pages/ClubProfilePage'
import { EventDetailPage } from '../pages/EventDetailPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RouteErrorPage } from '../pages/RouteErrorPage'
import { SavedEventsPage } from '../pages/SavedEventsPage'
import { ROUTES } from './paths'

/**
 * The app's route tree. main.tsx turns it into a browser router;
 * tests turn it into an in-memory router (tests/utils/renderWithRouter.tsx).
 */
export const routes: RouteObject[] = [
    {
        Component: DefaultLayout,
        ErrorBoundary: RouteErrorPage,
        children: [
            { path: ROUTES.home, Component: HomePage, handle: { fullBleed: true } },
            { path: ROUTES.event, Component: EventDetailPage },
            { path: ROUTES.savedEvents, Component: SavedEventsPage },
            { path: ROUTES.clubs, Component: BrowseClubsPage },
            { path: ROUTES.club, Component: ClubProfilePage },
            { path: '*', Component: NotFoundPage },
        ],
    },
]
