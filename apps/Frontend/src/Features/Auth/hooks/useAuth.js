import { useContext } from 'react'
import { AuthContext } from '@/Features/Auth/auth.context'
import { login, logout, register, verifyEmail, resendOtp, forgotPassword, resetPassword, setPassword } from '../Services/Auth.services'
import { queryClient } from "../../../lib/queryClinet"

export const useAuth = () => {
    const { user, setUser, loading, error } = useContext(AuthContext)

    const handleLogin = async ({ email, password }) => {
        try {
            const data = await login({ email, password });
            setUser(data?.user ?? null);
            return data;
        } catch (error) {
            console.log(error)
            throw error
        }
    }

    const handleRegister = async ({ username, email, password, mobileNo, role }) => {
        try {
            const data = await register({ username, email, password, mobileNo, role });
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    const handleLogout = async () => {
        try {
            await logout();
            setUser(null);
            queryClient.clear();
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    const handleVerifyEmail = async ({ email, otp }) => {
        try {
            const data = await verifyEmail({ email, otp })
            if (data?.user) {
                setUser(data.user);
            }
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    const handleResendOtp = async ({ email }) => {
        try {
            const data = await resendOtp({ email });
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    const handleForgetPassword = async ({ email }) => {
        try {
            const data = await forgotPassword({ email })
            return data
        } catch (error) {
            console.log(error)
            throw error;
        }
    }
    const handleResetPassword = async ({ email, otp, newPassword }) => {
        try {
            const data = await resetPassword({ email, otp, newPassword })
            return data
        } catch (error) {
            console.log(error)
            throw error
        }
    }

    const handleSetPassword = async ({ token, password }) => {
        try {
            const data = await setPassword({ token, password })
            return data
        } catch (error) {
            console.log(error)
            throw error
        }

    }

    return {
        user, setUser, loading, error, handleLogin, handleRegister, handleLogout, handleForgetPassword, handleResetPassword, handleVerifyEmail, handleResendOtp,
        handleSetPassword
    }
}

export default useAuth
