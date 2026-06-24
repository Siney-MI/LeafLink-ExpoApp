import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../../../constants/colors';
import { Icons } from '../../../constants/icons';

interface TabItemProps {
    title: string;
    IconComponent: any;
    iconName: string;
    isActive: boolean;
    onPress: () => void;
}

const TabItem = ({
    title,
    IconComponent,
    iconName,
    isActive,
    onPress,
}: TabItemProps) => (
    <Pressable
        onPress={onPress}
        style={[styles.tabItem, isActive && styles.tabItemActive]}
    >
        <IconComponent
            name={iconName}
            size={20}
            color={isActive ? colors.green.success700 : colors.text.secondary}
        />
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
            {title}
        </Text>
    </Pressable>
);

interface TamagotchiTabsProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export const TamagotchiTabs = ({
    activeTab,
    setActiveTab,
}: TamagotchiTabsProps) => {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabRowScroll}
        >
            <TabItem
                title="Vase"
                IconComponent={Icons.pot.Lib}
                iconName="pot-outline"
                isActive={activeTab === 'Vase'}
                onPress={() => setActiveTab('Vase')}
            />
            <TabItem
                title="Pflanze"
                IconComponent={Icons.flower.Lib}
                iconName="flower"
                isActive={activeTab === 'Pflanze'}
                onPress={() => setActiveTab('Pflanze')}
            />
            <TabItem
                title="Augen"
                IconComponent={Icons.eye.Lib}
                iconName="eye"
                isActive={activeTab === 'Augen'}
                onPress={() => setActiveTab('Augen')}
            />
            <TabItem
                title="Mund"
                IconComponent={Icons.mouth.Lib}
                iconName="eye-closed"
                isActive={activeTab === 'Mund'}
                onPress={() => setActiveTab('Mund')}
            />
            <TabItem
                title="Accessoires"
                IconComponent={Icons.necklace.Lib}
                iconName="necklace"
                isActive={activeTab === 'Accessoires'}
                onPress={() => setActiveTab('Accessoires')}
            />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    tabRowScroll: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: colors.green.detailA,
        paddingBottom: 10,
        marginBottom: 20,
        gap: 20,
        paddingHorizontal: 5,
    },
    tabItem: {
        alignItems: 'center',
        padding: 5,
        paddingHorizontal: 8,
    },
    tabItemActive: {
        borderBottomWidth: 2,
        borderBottomColor: colors.green.success700,
        paddingBottom: 3,
    },
    tabText: {
        fontSize: 12,
        color: colors.text.secondary,
        marginTop: 4,
    },
    tabTextActive: {
        color: colors.green.success700,
        fontWeight: 'bold',
    },
});
