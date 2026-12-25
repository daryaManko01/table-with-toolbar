function useServer() {
    // Адрес Express-сервера
    const SERVER_URL = "http://localhost:3000";

    // Вход в систему
    async function logIn(email, password) {
        const response = await fetch(`${SERVER_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                email,
                password,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Ошибка входа");
        }

        // Возвращаем объект пользователя
        return data.user;
    }

    // Регистрация пользователя
    async function userRegister(name, password, email, role) {
        try {
            const response = await fetch(`${SERVER_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    password,
                    email,
                    role
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Ошибка регистрации");
            }

            return true;

        } catch (error) {
            console.error("Registration error:", error);
            return false;
        }
    }

    async function authorizedFetch(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            credentials: "include",
            headers: {
                ...options.headers,
            },
        });

        if (response.status === 401 || response.status === 403) {
            window.dispatchEvent(
                new CustomEvent("auth:logout", {
                    detail: {
                        message: response.status === 403
                            ? "Ваш аккаунт заблокирован"
                            : "Сессия завершена. Войдите снова."
                    }
                })
            );
        }

        return response;
    }

    return {
        logIn,
        userRegister,
        authorizedFetch
    };
}

export default useServer;
