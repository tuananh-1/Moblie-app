const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(
    {
      ...env,
      babel: {
        dangerouslyAddModulePathsToTranspile: ['@expo/image-utils'],
      },
    },
    argv
  );

  // Alias jimp-compact to empty module for web builds
  config.resolve.alias = {
    ...config.resolve.alias,
    'jimp-compact': false,
    '@expo/image-utils': false,
  };

  return config;
};
