
import { apiRequest } from "./api.js";

// LOGIN
export async function login(phoneNumber, password) {
    const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
            phoneNumber,
            password,
        }),
    });

    // Save authentication token
    const token =
        data.token ||
        data.accessToken ||
        data.data?.token ||
        data.data?.accessToken;

    if (token) {
        localStorage.setItem("estategate_token", token);
    }

    return data;
}

// SEND OTP
export async function sendOTP(phoneNumber) {
    return await apiRequest("/api/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({
            phoneNumber,
        }),
    });
}

// VERIFY OTP
export async function verifyOTP(phoneNumber, otpCode) {
    return await apiRequest("/api/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({
            phoneNumber,
            otpCode,
        }),
    });
}

// RESET PASSWORD
export async function resetPassword(phoneNumber, otpCode, newPassword) {
    return await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
            phoneNumber,
            otpCode,
            newPassword,
        }),
    });
}

// LOGOUT
export function logout() {
    localStorage.removeItem("estategate_token");
}
