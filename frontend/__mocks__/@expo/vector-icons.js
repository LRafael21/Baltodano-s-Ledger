const React = require('react');
const { View } = require('react-native');

const MockIcon = () => React.createElement(View, { testID: 'mock-icon' });

module.exports = {
  Ionicons: MockIcon,
  MaterialIcons: MockIcon,
};
