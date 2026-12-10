import {api} from "../../../lib/axios"

export async function register({ username, email, password, mobileNo, role }) {
    try {
        const response = await api.post("/api/auth/register", { username, email, password, mobileNo, role });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of register : " + error);
        throw error;
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/api/auth/login", { email, password });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of login : " + error);
        throw error;
    }
}

export async function logout() {
    try {
        const response = await api.post("/api/auth/logout");
        return response.data;
    } catch (error) {
        console.log("Error in api Service of logout : " + error);
        throw error;
    }
}

export async function getMe() {
    try {
        const response = await api.get("/api/auth/getme");
        return response.data;
    } catch (error) {
        if (error.response?.status === 401) return null;
        console.error("Error in api Service of getMe : ", error);
        throw error;
    }
}

export async function verifyEmail({ email, otp }) {
    try {
        const response = await api.post("/api/auth/verify-email", { email, otp });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of verifyEmail : " + error);
        throw error;
    }
}

export async function resendOtp({ email }) {
    try {
        const response = await api.post("/api/auth/resend-otp", { email });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of resendOtp : " + error);
        throw error;
    }
}

export async function forgotPassword({ email }) {
    try {
        const response = await api.post("/api/auth/forget-password", { email });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of forgotPassword : " + error);
        throw error;
    }
}

export async function resetPassword({ email, otp, newPassword }) {
    try {
        const response = await api.post("/api/auth/reset-password", { email, otp, newPassword });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of resetPassword : " + error);
        throw error;
    }
}

export async function setPassword({ token, password }) {
    try {
        const response=await api.post("/api/auth/set-password",{token,password})
        return response.data
    } catch (error) {
        console.log("Error in the api Service of setPassword" + error)
        throw error
    }
}