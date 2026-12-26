
import Login from "../form/Login.jsx";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Header from "../header/Header.jsx";
import Img from "../../assets/image.png";
import Image from "react-bootstrap/Image";
import UsersTable from "../table/UsersTable.jsx";
import { useState, useEffect } from "react";
import { useNotification } from "../../context/NotificationContext.jsx";

function App() {
    const [user, setUser] = useState(() => {
        const savedUser = sessionStorage.getItem("user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            sessionStorage.removeItem("user");
            return null;
        }
    });

    const { showNotification } = useNotification();

    function handleLogin(user) {
        setUser(user);
        sessionStorage.setItem("user", JSON.stringify(user));
    }

    async function handleLogout() {
        try {
            await fetch(`${import.meta.env.VITE_API_URL}/logout`, {
                method: "POST",
                credentials: "include",
            });
        } finally {
            setUser(null);
            sessionStorage.removeItem("user");
        }
    }

    useEffect(() => {
        function handleLogout() {
            setUser(null);
            sessionStorage.removeItem("user");
            showNotification("Сессия завершена. Войдите снова.", "error");
        }

        window.addEventListener("auth:logout", handleLogout);

        return () => {
            window.removeEventListener("auth:logout", handleLogout);
        };
    }, [showNotification]);

    if (user !== null) {
        return (
            <Container fluid>
                <Header onLogout={handleLogout} />
                <UsersTable />
            </Container>
        );
    }

    return (
        <Container fluid className="min-vh-100 px-0">
            <Row className="min-vh-100 g-0">
                <Col
                    xs={12}
                    md={6}
                    className="d-flex flex-column p-3 p-sm-4 p-lg-5"
                >
                    <div className="mb-4">
                        <Header />
                    </div>

                    <div
                        className="my-auto mx-auto w-100 py-4"
                        style={{ maxWidth: "380px" }}
                    >
                        <Login logUser={handleLogin} />
                    </div>
                </Col>

                <Col
                    xs={12}
                    md={6}
                    className="bg-primary position-relative"
                    style={{ minHeight: "250px" }}
                >
                    <Image
                        src={Img}
                        alt="Image"
                        className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                    />
                </Col>
            </Row>
        </Container>
    );
}

export default App;