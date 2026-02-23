// Expo + Flow (needed so Jest can parse react-native/jest/setup.js).
// api.cache(false) para que cambios en .env se reflejen sin --clear
module.exports = function (api) {
  api.cache(false);
  return {
    presets: ['babel-preset-expo', '@babel/preset-flow'],
    plugins: [['module:react-native-dotenv', { path: '.env' }]],
  };
};
