/**
 * Disable autolinking for problematic native modules.
 * Here we exclude '@mgcrea/vision-camera-barcode-scanner' which is not
 * compatible with our current RN/Expo iOS setup (modular headers + use_frameworks).
 */
module.exports = {
  dependencies: {
    '@mgcrea/vision-camera-barcode-scanner': {
      platforms: {
        ios: null,
        android: null,
      },
    },
  },
};
