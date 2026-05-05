import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '../../components/animated-icon';

import { GluestackUIProvider } from '../../components/ui/gluestack-ui-provider';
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
                        headerTitle: 'LeafLink',
                        headerStyle: {
                            backgroundColor: '#F5FAF4',
                        },
                        headerTintColor: '#171717',
                        headerTitleStyle: {
                            fontWeight: 'bold',
                            color: '#66B584',
                            
                        },
                        headerTitleAlign: 'center',
                    }}
                />
            </ThemeProvider>
        </GluestackUIProvider>
    );
}
