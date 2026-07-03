import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '../../components/animated-icon';

import { GluestackUIProvider } from '../../components/ui/gluestack-ui-provider';
import { colors } from '../../constants/colors';
import '../../global.css';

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

                    //für jeden screen seperaten titel
                >
                    <Stack.Screen
                        name="index"
                        options={{ headerTitle: 'Pflanze erkennen' }}
                    />
                    <Stack.Screen
                        name="cameraScreen"
                        options={{ headerTitle: 'Pflanze scannen' }}
                    />
                    <Stack.Screen
                        name="diagnosisCameraScreen"
                        options={{ headerTitle: 'Krankheit scannen' }}
                    />
                    <Stack.Screen
                        name="diagnosisScreen"
                        options={{ headerTitle: 'Krankheit diagnostizieren' }}
                    />
                    <Stack.Screen
                        name="addPlant"
                        options={{ headerTitle: 'Daten einpflegen' }}
                    />
                    <Stack.Screen
                        name="customizeTamagotchi"
                        options={{ headerTitle: 'Pflanze gestalten' }}
                    />
                </Stack>
            </ThemeProvider>
        </GluestackUIProvider>
    );
}
