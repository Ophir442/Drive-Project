// API Configuration
import Constants from 'expo-constants';

const getDevServerIP = () => {
  const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
  return debuggerHost?.split(':')[0] || 'localhost';
};

const isDev = __DEV__;

export const API_BASE_URL = isDev
  ? `http://${getDevServerIP()}:3000/api`
  : 'https://your-production-url.com/api';

// Export other configuration if needed
export default {
    API_BASE_URL,
};
