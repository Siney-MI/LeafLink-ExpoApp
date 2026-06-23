import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const CloudinaryRenderer = ({
    uri,
    style,
}: {
    uri: string;
    style?: any;
}) => {
    if (!uri) return <View />;

    return (
        <Image
            source={{ uri }}
            style={[styles.absoluteImage, style]}
            contentFit="contain"
        />
    );
};

const styles = StyleSheet.create({
    absoluteImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
});
