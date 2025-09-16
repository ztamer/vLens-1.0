module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['expo'],
    plugins: [
      // Reanimated plugin must be listed last
      'react-native-worklets/plugin',
    ],
  };
};
