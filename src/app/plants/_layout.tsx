import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '../../components/animated-icon';

import { GluestackUIProvider } from '../../components/ui/gluestack-ui-provider';
import { colors } from '../../constants/colors';
import '../../global.css';

export default function PlantsLayout() {
    const colorScheme = useColorScheme();
    return (
        <GluestackUIProvider mode="light">
            <ThemeProvider
                value={colorScheme === 'light' ? DefaultTheme : DefaultTheme}
            >
                <AnimatedSplashOverlay />
                <Stack
                    screenOptions={{
                        headerTitle: 'Mein Garten',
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
                >
                    <Stack.Screen
                        name="index"
                        options={{ headerTitle: 'Mein garten' }}
                    />
                    <Stack.Screen
                        name="plantDetails"
                        options={{ headerTitle: 'Mein garten' }}
                    />
                    <Stack.Screen
                        name="editPlant"
                        options={{ headerTitle: 'Pflanze bearbeiten' }}
                    />
                    <Stack.Screen
                        name="editTamagotchi"
                        options={{ headerTitle: 'Pflanze bearbeiten' }}
                    />
                </Stack>
            </ThemeProvider>
        </GluestackUIProvider>
    );
}
