module.exports = {
    preset: 'jest-expo',
    transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@gluestack-ui/.*|@legendapp/.*|@react-native-firebase/.*)',
    ],
    moduleNameMapper: {
        '\\.css$': 'identity-obj-proxy',
    },
    setupFiles: ['./jest.setup.js'],
};
