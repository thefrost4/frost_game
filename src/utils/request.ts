import axios from 'axios'
import toast from 'react-hot-toast'


const request = axios.create({
    baseURL: import.meta.env.VITE_URL,
    timeout: 5000,
    withCredentials: true
})

request.interceptors.request.use((config) => {
    console.log('[Request]', config.method?.toUpperCase(), config.url)
    console.log('[Request] WithCredentials:', config.withCredentials)
    console.log('[Request] Headers:', config.headers)
    return config
}, () => { })

request.interceptors.response.use((response) => {
    return response
}, (error) => {
    // 检查是否跳过 toast 提示
    const config = error.config;
    const skipToast = config?._silent;

    // 如果是请求被取消（AbortError），不显示 toast，静默处理
    if (axios.isCancel(error)) {
        return Promise.reject(error);
    }

    let errorMsg = '';
    if (error.response) {
        switch (error.response.status) {
            case 400:
                errorMsg = error.response.data.message || '请求参数错误';
                break;
            case 401:
                errorMsg = '未登录或密码错误';
                // 401 错误通常需要特殊处理，比如跳转登录页
                // 这里仍然显示 toast，但可以根据需要调整
                break;
            case 403:
                errorMsg = '拒绝访问';
                break;
            case 404:
                errorMsg = '请求地址出错';
                break;
            case 500:
                errorMsg = '服务器内部错误';
                break;
            default:
                errorMsg = `连接错误 ${error.response.status}`;
        }
    } else if (error.request) {
        errorMsg = '网络连接超时，请检查网络配置';
    } else {
        errorMsg = '请求配置错误';
    }

    // 只有在非静默模式下才显示 toast
    if (!skipToast) {
        toast.error(errorMsg);
    }

    return Promise.reject(error);
})

export default request
