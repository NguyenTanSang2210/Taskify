import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { getAccessToken, onAccessTokenChange, refreshSession, revokeSession, setAccessToken, tokenExpiresAt } from '../auth/session';
import { SESSION_SIGNAL_KEY, hasSessionSignal, removeLegacyKeys, signalSignedIn, signalSignedOut } from '../auth/sessionSignal';
import { rememberCurrentPage, takeReturnTo } from '../auth/returnTo';

const AuthContext = createContext(null);

const toUser = (data) => ({ id: data.userId, username: data.username, fullName: data.fullName, role: data.role });

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(getAccessToken);
    const [user, setUser] = useState(null);
    // false cho tới khi biết có phiên hay không (tải lại trang → hỏi /auth/refresh)
    const [ready, setReady] = useState(false);

    useEffect(() => onAccessTokenChange(setToken), []);

    const clearLocal = useCallback(() => {
        setAccessToken(null);
        signalSignedOut();
        setUser(null);
    }, []);

    // Khởi động: dọn khóa cũ trong localStorage (token trước P3-14, thông tin người dùng) và khôi phục phiên từ cookie refresh
    useEffect(() => {
        removeLegacyKeys();
        let cancelled = false;
        refreshSession()
            .then((data) => {
                if (cancelled) return;
                if (!hasSessionSignal()) signalSignedIn();
                setUser(toUser(data));
            })
            .catch(() => {
                if (!cancelled) clearLocal();
            })
            .finally(() => {
                if (!cancelled) setReady(true);
            });
        return () => {
            cancelled = true;
        };
    }, [clearLocal]);

    const login = (userData, newToken) => {
        setAccessToken(newToken);
        signalSignedIn();
        setUser(userData);
    };

    const logout = useCallback(() => {
        revokeSession();
        clearLocal();
        takeReturnTo(); // tự đăng xuất: người đăng nhập sau không bị đưa về trang của người trước
    }, [clearLocal]);

    // Thông tin người dùng chỉ giữ trong bộ nhớ; tải lại trang sẽ lấy lại từ /auth/refresh
    const updateUser = (newUserData) => {
        setUser(newUserData);
    };

    // Thay access token của phiên hiện tại (vd. sau khi đổi mật khẩu: server cấp token + cookie refresh mới)
    const updateToken = (newToken) => {
        if (newToken) setAccessToken(newToken);
    };

    // Làm mới chủ động ~1 phút trước khi access token hết hạn (không đợi request kế tiếp bị 401)
    useEffect(() => {
        if (!token) return undefined;
        const expiresAt = tokenExpiresAt(token);
        if (!expiresAt) return undefined;
        const delay = Math.max(expiresAt - Date.now() - 60_000, 5_000);
        const timer = setTimeout(() => {
            refreshSession().catch(() => {
                clearLocal();
                rememberCurrentPage();
                window.location.assign("/login?reason=expired");
            });
        }, Math.min(delay, 2147483647));
        return () => clearTimeout(timer);
    }, [token, clearLocal]);

    // Đồng bộ giữa các tab: tab khác đăng xuất → tab này cũng đăng xuất; tab khác đăng nhập → nhận phiên qua cookie
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key !== SESSION_SIGNAL_KEY) return;
            if (!e.newValue) {
                setAccessToken(null);
                setUser(null);
            } else if (!getAccessToken()) {
                refreshSession().then((data) => setUser(toUser(data))).catch(() => {});
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, ready, login, logout, updateUser, updateToken }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
