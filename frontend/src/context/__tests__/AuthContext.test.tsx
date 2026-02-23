
import React from 'react';
import { useAuth } from '../AuthContext';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../../api/apollo', () => ({
  getStoredToken: jest.fn().mockResolvedValue(null),
  setStoredToken: jest.fn(),
  setOnUnauthorized: jest.fn(),
}));

function Consumer() {
  useAuth();
  return null;
}

describe('AuthContext', () => {
  it('useAuth está definido', () => {
    expect(typeof useAuth).toBe('function');
  });
});
