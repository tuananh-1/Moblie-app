const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Respect browser field in package.json for web builds
// This allows us to stub out Node.js-only modules like jimp-compact
config.resolver.resolverMainFields = ['browser', 'react-native', 'main'];

module.exports = config;
