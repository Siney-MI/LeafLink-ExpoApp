const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.extraNodeModules = {
  'react-native-config': require.resolve('react-native-config'),
};
module.exports = config;