const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const session = require("express-session");

require("dotenv").config();

const crypto = require("crypto");
const nodemailer = require("nodemailer");

const app = express();


const transporter = nodemailer.createTransport({
    host: "smtp.mail.ru",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(session({

    //секретный ключ для шифрования пользователей
    secret: process.env.SESSION_SECRET,

    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

let users = [
    {
        id: 1,
        password: "12345",
        name: "Алексей Смирнов",
        role: "Разработчик",
        email: "a.smirnov@example.com",
        status: "active",
        exactDate: "23 дек 2026, 19:40"
    },
    {
        id: 2,
        password: "12345",
        name: "Елена Ковалева",
        role: "Менеджер проектов",
        email: "e.kovaleva@example.com",
        status: "active",
        exactDate: "23 дек 2026, 19:45"
    },
    {
        id: 3,
        password: "12345",
        name: "Нина Симонова",
        role: "Аналитик",
        email: "n.simonova@example.com",
        status: "blocked",
        exactDate: "02 дек 2026, 14:15"
    },
    {
        id: 4,
        password: "12345",
        name: "Дмитрий Волков",
        role: "Дизайнер",
        email: "d.volkov@example.com",
        status: "unverified",
        exactDate: "23 дек 2026, 17:30"
    }
];

//функция проверки вызывается перед тем как дойти до основного эндпоинта
function checkUser(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Необходима авторизация"
        });
    }

    const user = users.find(
        (user) => user.id === req.session.userId
    );

    //сессия уничтожается с помощью метода destroy чтобы клиент не мог заходить опять с тем же ключом
    if (!user) {
        return req.session.destroy(() => {
            res.status(401).json({
                message: "Пользователь не найден"
            });
        });
    }

    if (user.status === "blocked") {
        return req.session.destroy(() => {
            res.status(403).json({
                message: "Ваш аккаунт заблокирован"
            });
        });
    }

    req.user = user;
    next();
}

app.get("/users", checkUser, (req, res) => {
    const safeUsers = users.map(({ password, ...user }) => user);
    res.json(safeUsers);
});


// Блокировка и разблокировка пользователей
app.patch("/users/status", checkUser, (req, res) => {

    const { selectedIds, status } = req.body
    users = users.map((user) =>
        selectedIds.includes(user.id)
            ? { ...user, status }
            : user
    );

    res.json(users);
});


// Удаление выбранных пользователей
app.delete("/users", checkUser, (req, res) => {

    const { selectedIds } = req.body;
    users = users.filter((user) => !selectedIds.includes(user.id));
    res.json(users);
});


// Удаление всех неподтверждённых пользователей
app.delete("/users/unverified", checkUser, (req, res) => {
    users = users.filter((user) => user.status !== "unverified");

    res.json(users);
});


// Регистрация
app.post("/register", async (req, res) => {
    try {
        const { name, password, email, role } = req.body;

        if (!name || !password || !email) {
            return res.status(400).json({
                message: "Заполните все обязательные поля"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Проверяем, зарегистрирован ли уже такой email
        const existingUser = users.find(
            (user) => user.email.toLowerCase() === normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message: "Пользователь с таким email уже существует"
            });
        }

        // Хешируем пароль
        const passwordHash = await bcrypt.hash(password, 10);

        // Создаём случайный токен
        const verificationToken = crypto.randomBytes(32).toString("hex");

        // Сохраняем только хеш токена
        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        const newUser = {
            id: Date.now(),
            password: passwordHash,
            name,
            email: normalizedEmail,
            role: role || "Пользователь",
            status: "unverified",
            exactDate: new Date().toLocaleString("ru-RU"),

            verificationTokenHash,
        };

        users.push(newUser);

        // Формируем ссылку подтверждения
        const verificationLink =
            `http://localhost:3000/verify?token=${verificationToken}`;

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,

                to: normalizedEmail,
                subject: "Подтверждение регистрации",
                html: `
                    <h2>Здравствуйте, ${name}!</h2>
                    <p>Для подтверждения email перейдите по ссылке:</p>
                    <a href="${verificationLink}">
                        Подтвердить email
                    </a>
                `
            });
        } catch (emailError) {
            // Если письмо не отправилось, удаляем созданного пользователя
            users = users.filter((user) => user.id !== newUser.id);

            console.error("Email sending error:", emailError);

            return res.status(500).json({
                message: "Не удалось отправить письмо. Попробуйте позже."
            });
        }

        res.status(201).json({
            message: "Регистрация успешна. Проверьте свою почту."
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Ошибка регистрации"
        });
    }
});

// Подтверждение email
app.get("/verify", (req, res) => {
    const { token } = req.query;

    if (!token) {
        return res.status(400).send("Отсутствует токен подтверждения");
    }

    // Получаем хеш токена из ссылки
    const verificationTokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // Ищем пользователя с таким токеном
    const user = users.find(
        (user) => user.verificationTokenHash === verificationTokenHash
    );

    if (!user) {
        return res.status(400).send("Ссылка недействительна");
    }

    // Активируем пользователя
    user.status = "active";

    // Удаляем использованный токен
    delete user.verificationTokenHash;

    res.send("Email успешно подтверждён! Теперь вы можете войти в аккаунт.");
});


// Вход
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = users.find((user) => user.email === email);

    if (!user) {
        return res.status(401).json({
            message: "Неверный логин или пароль"
        });
    }

    // Note: сравниваем введённый пароль с сохранённым хэшем
    //const isPasswordValid = await bcrypt.compare(password, user.password);

    const isPasswordValid = user.password.startsWith("$2")
        ? await bcrypt.compare(password, user.password)
        : password === user.password;



    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Неверный логин или пароль"
        });
    }

    if (user.status === "blocked") {
        return res.status(403).json({
            message: "Ваш аккаунт заблокирован"
        });
    }

    user.exactDate = new Date().toLocaleString("ru-RU");

    // Не отправляем хэш пароля в React
    const { password: passwordHash, ...safeUser } = user;

    //устанавливаем айди для объекта сессии (кукки) с которым ходит пользователь
    req.session.userId = user.id;

    res.json({
        message: "Вход выполнен",
        user: safeUser
    });
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});


