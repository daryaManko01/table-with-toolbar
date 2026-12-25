
import { createContext, useContext, useState } from "react";
import Toast from "react-bootstrap/Toast";
import ToastContainer from "react-bootstrap/ToastContainer";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
    const [notification, setNotification] = useState(null);

    function showNotification(message, type = "success") {
        setNotification({
            message,
            type,
            id: Date.now()
        });
    }

    function hideNotification() {
        setNotification(null);
    }

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}

            <ToastContainer position="top-end" className="p-3">
                <Toast
                    key={notification?.id}
                    show={notification !== null}
                    onClose={hideNotification}
                    bg={notification?.type === "error" ? "danger" : "success"}
                    delay={3000}
                    autohide
                >
                    <Toast.Body className="text-white">
                        {notification?.message}
                    </Toast.Body>
                </Toast>
            </ToastContainer>
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            "useNotification must be used inside NotificationProvider"
        );
    }

    return context;
}
