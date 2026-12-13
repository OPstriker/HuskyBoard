import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

// Used while Figtree loads, or if it can't.
const FALLBACK_FONTS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`

/**
 * HuskyBoard's look, shared by every page (main.tsx passes it to ChakraProvider):
 * Northeastern red as the main color, the Figtree font, slightly rounder corners and
 * a soft page background so white cards stand out.
 */
const config = defineConfig({
    globalCss: {
        html: {
            // Solid buttons, checkboxes, avatars and focus rings use the brand color.
            colorPalette: 'brand',
            bg: 'bg.subtle',
        },
    },
    theme: {
        tokens: {
            // Figtree is bundled with the app (main.tsx imports it), so it needs no internet.
            fonts: {
                heading: { value: `'Figtree Variable', ${FALLBACK_FONTS}` },
                body: { value: `'Figtree Variable', ${FALLBACK_FONTS}` },
            },
            colors: {
                // Northeastern red (#C8102E) is brand.600.
                brand: {
                    50: { value: '#fdf2f3' },
                    100: { value: '#fbe3e6' },
                    200: { value: '#f6c4cb' },
                    300: { value: '#ee96a2' },
                    400: { value: '#e15a6d' },
                    500: { value: '#d42a42' },
                    600: { value: '#c8102e' },
                    700: { value: '#a50d26' },
                    800: { value: '#870c22' },
                    900: { value: '#6f0c1f' },
                    950: { value: '#3e030d' },
                },
            },
        },
        semanticTokens: {
            colors: {
                brand: {
                    solid: { value: '{colors.brand.600}' },
                    contrast: { value: 'white' },
                    fg: { value: { _light: '{colors.brand.700}', _dark: '{colors.brand.300}' } },
                    subtle: { value: { _light: '{colors.brand.50}', _dark: '{colors.brand.900}' } },
                    muted: { value: { _light: '{colors.brand.100}', _dark: '{colors.brand.800}' } },
                    emphasized: {
                        value: { _light: '{colors.brand.200}', _dark: '{colors.brand.700}' },
                    },
                    focusRing: { value: '{colors.brand.500}' },
                    border: {
                        value: { _light: '{colors.brand.500}', _dark: '{colors.brand.400}' },
                    },
                },
            },
            // Corner rounding used by buttons, inputs, badges and menus.
            radii: {
                l1: { value: '{radii.sm}' },
                l2: { value: '{radii.md}' },
                l3: { value: '{radii.lg}' },
            },
        },
    },
})

export const system = createSystem(defaultConfig, config)
