import React, { createContext, useContext, useEffect, useState } from 'react'
// import { useNavigate, useLocation } from 'react-router-dom'
interface AuthContextType {
    user: string;
    loading: boolean;
}
const AuthContext = createContext<AuthContextType>(null!)
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user /* , setUser */] = useState<string>(null!)
    const [loading /* , setLoading */] = useState<boolean>(true)
    useEffect(() => {

    })
    return (<AuthContext.Provider value={{ user, loading }}>
        {children}
    </AuthContext.Provider>)
}
export const useAuth = () => useContext(AuthContext)