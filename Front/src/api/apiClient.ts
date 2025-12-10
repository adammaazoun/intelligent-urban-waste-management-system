import axios from 'axios';

// Use environment variable or fallback to default
export const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:9090/api';


const apiCall = async <T, D = unknown>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  data?: D
): Promise<T> => {
  try {
    const response = await axios({
      method,
      url: `${baseURL}${endpoint}`,
      data,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log("API endpoit:", endpoint);
    return response.data;
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message || error.message
      : 'Unknown error';
    console.error(`API Error [${method} ${endpoint}]:`, message);
    throw new Error(message);
  }
};

export default apiCall;