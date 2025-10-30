import router from '@/router';
import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: process.env.VUE_APP_BASE_URL,
    timeout: 5000,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
    withCredentials: true
})

axiosInstance.interceptors.request.use(config => {
    const accessToken = localStorage.getItem('access_token')

    if (accessToken) {
        config.headers['Authorization'] = `Bearer ${accessToken}`
    }

    return config
})

axiosInstance.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config

        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            const refreshToken = localStorage.getItem('refresh_token')
            
            if (refreshToken) {
                try {
                    const response = await axios.post('api/auth/token/refresh/', {
                        refresh: refreshToken
                    })

                    const { access: newAccessToken, refresh: newRefreshToken } = response.data

                    localStorage.setItem('access_token', newAccessToken)
                    localStorage.setItem('refresh_token', newRefreshToken)

                    originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`

                    return axiosInstance(originalRequest)
                } catch (refreshError) {
                    console.error('Refresh token is invalid or expired.', refreshError)
                    localStorage.clear()
                    window.location.href = '/login'
                    
                    return Promise.reject(refreshError)
                }
            } else {
                localStorage.clear()
                window.location.href = '/login'

                return Promise.reject(error)
            }
        }
        return Promise.reject(error)
    }
)

export default axiosInstance