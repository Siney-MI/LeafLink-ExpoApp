import { NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '../constants/theme';

export default function AppTabs() {
    const scheme = useColorScheme();
    const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

    return (
        <NativeTabs
            backgroundColor={colors.background}
            indicatorColor="#E8F5E9"
            labelStyle={{ selected: { color: colors.text } }}
        >
            <NativeTabs.Trigger name="haus" disablePopToTop>
                <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/home.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="camera" disablePopToTop>
                <NativeTabs.Trigger.Label>Erkennen</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/search.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="plants" disablePopToTop>
                <NativeTabs.Trigger.Label>Plants</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/plant.png')}
                    renderingMode="template"
                />
                {/* <FontAwesome5 name="leaf" size={24} color="black" /> */}
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="games" disablePopToTop>
                <NativeTabs.Trigger.Label>Games</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/controller.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="settings" disablePopToTop>
                <NativeTabs.Trigger.Label>
                    Einstellungen
                </NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/settings.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
