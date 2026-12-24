function useServer() {
    async function logIn(login, password) {
        if (login === "12345" || password === "12345") {
            return true
        }
        return false
    }

    async function userRegister(login, password, email) {
        if(email === "test") {
            return true
        }
        return false
    }

    return {
        logIn,
        userRegister,
    }
}

export default useServer;