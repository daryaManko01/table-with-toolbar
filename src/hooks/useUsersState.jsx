import { useEffect, useState } from "react";
import useServer from "./useServer.jsx";

const API_URL = import.meta.env.VITE_API_URL;

function useUsers() {
    const [users, setUsers] = useState([]);
    const { authorizedFetch } = useServer();

    useEffect(() => {
        authorizedFetch(`${API_URL}/users`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch users");
                }

                return response.json();
            })
            .then((data) => {
                setUsers(data);
            })
            .catch((error) => {
                console.error("Error loading users:", error);
            });
    }, []);

    async function updateUsers(url, options = {}) {
        try {
            const response = await authorizedFetch(url, options);

            if (!response.ok) {
                throw new Error("Request failed");
            }

            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error("Server error:", error);
            throw error;
        }
    }

    function blockUsers(selectedIds) {
        return updateUsers(`${API_URL}/users/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                selectedIds,
                status: "blocked",
            }),
        });
    }

    function unblockUsers(selectedIds) {
        return updateUsers(`${API_URL}/users/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                selectedIds,
                status: "active",
            }),
        });
    }

    function deleteUsers(selectedIds) {
        return updateUsers(`${API_URL}/users`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ selectedIds }),
        });
    }

    function deleteUnverifiedUsers() {
        return updateUsers(`${API_URL}/users/unverified`, {
            method: "DELETE",
        });
    }

    return {
        blockUsers,
        unblockUsers,
        deleteUsers,
        deleteUnverifiedUsers,
        users,
    };
}

export default useUsers;