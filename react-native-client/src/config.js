// API Configuration
import Constants from 'expo-constants';

const getDevServerIP = () => {
  const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
  return debuggerHost?.split(':')[0] || 'localhost';
};

export const API_BASE_URL = `http://${getDevServerIP()}:3000/api`;

export default {
    API_BASE_URL,
};
