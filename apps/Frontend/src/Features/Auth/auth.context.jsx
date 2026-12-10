/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react"
import { getMe } from "./Services/Auth.services";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const response = await getMe();
                setUser(response?.user ?? null);
            } catch(err) {
                setUser(null);
                setError(err)
            } finally {
                setLoading(false);
            }
        }
        getAndSetUser();
    },[])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, error }}>
            {children}
        </AuthContext.Provider>
    )

}