import { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import FloatingLabel from 'react-bootstrap/FloatingLabel';
import InputGroup from 'react-bootstrap/InputGroup';
import useServer from "../../hooks/useServer.jsx";
import { useNotification } from "../../context/NotificationContext.jsx";

function Login({ logUser }) {

    const {
        logIn,
        userRegister
    } = useServer();

    const { showNotification } = useNotification();

    const [showPassword, setShowPassword] = useState(false);
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('');

    async function clickLogin(e) {
        e.preventDefault();

        try {
            const logg = await logIn(email, password);

            if (logg) {
                logUser(logg);
                showNotification("Вы успешно вошли в систему!");
            }
        } catch (error) {
            showNotification(error.message, "error");
        }
    }

    async function clickRegister(e) {
        e.preventDefault();

        try {
            const response = await userRegister(name, password, email, role);

            if (response) {
                showNotification("Регистрация прошла успешно!");
                setIsRegister(false);
                setPassword('');
            } else {
                showNotification("Не удалось зарегистрироваться", "error");
            }
        } catch (error) {
            showNotification(error.message || "Ошибка регистрации", "error");
        }
    }

    return (
        <div className="w-100">

            <h3 className="fw-bold mb-3 mb-md-4 text-center">
                {isRegister ? 'Регистрация' : 'Вход в систему'}
            </h3>

            <Form
                onSubmit={(e) =>
                    isRegister ? clickRegister(e) : clickLogin(e)
                }
            >

                {/* Почта */}
                <InputGroup className="mb-3">
                    <FloatingLabel
                        controlId="floatingLogin"
                        label="Почта"
                    >
                        <Form.Control
                            type="email"
                            placeholder="Почта"
                            className="border-end-0 shadow-none"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </FloatingLabel>

                    <InputGroup.Text className="bg-white border-start-0 text-muted">
                        <i className="bi bi-envelope-fill"></i>
                    </InputGroup.Text>
                </InputGroup>

                {/* Пароль */}
                <InputGroup className="mb-3">
                    <FloatingLabel
                        controlId="floatingPassword"
                        label="Пароль"
                    >
                        <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Пароль"
                            className="border-end-0 shadow-none"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </FloatingLabel>

                    <InputGroup.Text
                        onClick={() => setShowPassword(!showPassword)}
                        className="bg-white border-start-0 text-muted"
                        style={{ cursor: 'pointer' }}
                    >
                        <i
                            className={`bi ${
    showPassword
        ? 'bi-eye-slash-fill'
        : 'bi-eye-fill'
}`}
                        ></i>
                    </InputGroup.Text>
                </InputGroup>

                {/* Имя при регистрации */}
                {isRegister && (
                    <InputGroup className="mb-3">
                        <FloatingLabel
                            controlId="floatingName"
                            label="Имя"
                        >
                            <Form.Control
                                type="text"
                                placeholder="Имя"
                                className="shadow-none"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </FloatingLabel>
                    </InputGroup>
                )}

                {/* Роль при регистрации */}
                {isRegister && (
                    <InputGroup className="mb-3">
                        <FloatingLabel
                            controlId="floatingRole"
                            label="Роль"
                        >
                            <Form.Control
                                type="text"
                                placeholder="Роль"
                                className="shadow-none"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                required
                            />
                        </FloatingLabel>
                    </InputGroup>
                )}

                {/* Кнопка */}
                <Button
                    type="submit"
                    className="w-100 py-2 fw-medium border-0 mt-2"
                    style={{
                        backgroundColor: 'rgba(149, 26, 42, 1)',
                        color: '#fff'
                    }}
                >
                    {isRegister ? 'Зарегистрироваться' : 'Войти'}
                </Button>

            </Form>

            {/* Переключение входа и регистрации */}
            <div className="d-flex flex-wrap justify-content-center align-items-center gap-1 mt-3 mt-md-4 pt-2 small text-center">

                <span className="text-muted">
                    {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
                </span>

                <button
                    type="button"
                    onClick={() => setIsRegister(!isRegister)}
                    className="btn btn-link p-0 align-baseline text-decoration-underline small"
                    style={{ color: 'rgba(149, 26, 42, 1)' }}
                >
                    {isRegister ? 'Войти' : 'Зарегистрироваться'}
                </button>

            </div>

        </div>
    );
}

export default Login;