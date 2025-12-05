const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Add additional file extensions for asset resolution
config.resolver.assetExts.push("md");

module.exports = config;
