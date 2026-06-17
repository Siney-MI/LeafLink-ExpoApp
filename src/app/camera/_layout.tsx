import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '../../components/animated-icon';

import { GluestackUIProvider } from '../../components/ui/gluestack-ui-provider';
import '../../global.css';
import { colors } from '../../constants/colors';

export default function CameraLayout() {
    const colorScheme = useColorScheme();
    return (
        <GluestackUIProvider mode="light">
            <ThemeProvider
                value={colorScheme === 'light' ? DefaultTheme : DefaultTheme}
            >
                <AnimatedSplashOverlay />
                <Stack
                    screenOptions={{
                        headerTitle: 'Pflanze erkennen',
                        headerStyle: {
                            backgroundColor: colors.background.background,
                        },
                        headerTintColor: colors.text.main,
                        headerTitleStyle: {
                            fontWeight: 'bold',
                            color: colors.green.success700,
                        },
                        headerTitleAlign: 'center',
                        headerBackButtonDisplayMode: 'minimal',
                    }}
                />
            </ThemeProvider>
        </GluestackUIProvider>
    );
}
