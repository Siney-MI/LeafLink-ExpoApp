import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '../../../components/animated-icon';

import { GluestackUIProvider } from '../../../components/ui/gluestack-ui-provider';
import { colors } from '../../../constants/colors';
import '../../../global.css';

export default function PlantsLayout() {
    const colorScheme = useColorScheme();
    return (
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
                />
    );
}
