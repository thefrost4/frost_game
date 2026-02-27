import request from '@/utils/request'

const login = async (username: string, password: string) => {
    const response = await request({
        url: '/auth/login',
        method: 'post',
        data: { username, password }
    })
    return response.data
}
const register = async (username: string, password: string, email: string) => {
    const response = await request({
        url: '/auth/register',
        method: 'post',
        data: { username, password, email }
    })
    return response.data
}
export { login, register }