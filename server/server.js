const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const crypto = require("crypto");
const { google } = require("googleapis");
const { Pool } = require("pg");
const path = require("path");

// Загружаем .env именно из папки server
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

// Подключение к PostgreSQL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

const app = express();

// Render работает через proxy
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}
const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
});

const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client
});

// Разрешаем запросы от frontend
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Настройки сессии
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }
}));
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

//функция проверки вызывается перед тем как дойти до основного эндпоинта
//Проверка авторизации пользователя
async function checkUser(req, res, next) {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Необходима авторизация"
            });
        }

        // Ищем пользователя в PostgreSQL
        const result = await pool.query(
            `SELECT * FROM users WHERE id = $1`,
            [req.session.userId]
        );

        const user = result.rows[0];

        // Если пользователь не найден — удаляем сессию
        if (!user) {
            return req.session.destroy(() => {
                res.status(401).json({
                    message: "Пользователь не найден"
                });
            });
        }

        // Если пользователь заблокирован — удаляем сессию
        if (user.status === "blocked") {
            return req.session.destroy(() => {
                res.status(403).json({
                    message: "Ваш аккаунт заблокирован"
                });
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error("Authorization error:", error);

        res.status(500).json({
            message: "Ошибка проверки авторизации"
        });
    }
}

// Получение пользователей
app.get("/users", checkUser, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role, status,
                    exact_date AS "exactDate"
             FROM users
             ORDER BY exact_date DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({ message: "Ошибка получения пользователей" });
    }
});


// Блокировка и разблокировка пользователей
// Блокировка и разблокировка пользователей
app.patch("/users/status", checkUser, async (req, res) => {
    try {
        const { selectedIds, status } = req.body;

        if (!Array.isArray(selectedIds) ||
            !["active", "blocked"].includes(status)) {
            return res.status(400).json({
                message: "Некорректные данные"
            });
        }

        await pool.query(
            `UPDATE users
             SET status = $1
             WHERE id = ANY($2::int[])`,
            [status, selectedIds]
        );

        // Проверяем, заблокировал ли администратор сам себя
        if (status === "blocked" && selectedIds.includes(req.user.id)) {
            return req.session.destroy((error) => {
                if (error) {
                    return res.status(500).json({
                        message: "Ошибка завершения сессии"
                    });
                }

                res.clearCookie("connect.sid", { path: "/" });

                return res.status(403).json({
                    message: "Ваш аккаунт заблокирован"
                });
            });
        }

        // Получаем полный обновлённый список
        const result = await pool.query(
            `SELECT id, name, email, role, status,
                    exact_date AS "exactDate"
             FROM users
             ORDER BY exact_date DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Update users error:", error);
        res.status(500).json({
            message: "Ошибка изменения статуса"
        });
    }
});


// Удаление выбранных пользователей
app.delete("/users", checkUser, async (req, res) => {
    try {
        const { selectedIds } = req.body;

        if (!Array.isArray(selectedIds)) {
            return res.status(400).json({ message: "Некорректные данные" });
        }

        await pool.query(
            `DELETE FROM users
             WHERE id = ANY($1::int[])`,
            [selectedIds]
        );

        // Получаем полный обновлённый список
        const result = await pool.query(
            `SELECT id, name, email, role, status,
                    exact_date AS "exactDate"
             FROM users
             ORDER BY exact_date DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Delete users error:", error);
        res.status(500).json({ message: "Ошибка удаления пользователей" });
    }
});


// Удаление всех неподтверждённых пользователей
app.delete("/users/unverified", checkUser, async (req, res) => {
    try {
        await pool.query(
            `DELETE FROM users
             WHERE status = 'unverified'`
        );

        // Получаем полный обновлённый список
        const result = await pool.query(
            `SELECT id, name, email, role, status,
                    exact_date AS "exactDate"
             FROM users
             ORDER BY exact_date DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Delete unverified users error:", error);
        res.status(500).json({ message: "Ошибка удаления пользователей" });
    }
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

        // Хешируем пароль
        const passwordHash = await bcrypt.hash(password, 10);

        // Создаём токен подтверждения
        const verificationToken = crypto.randomBytes(32).toString("hex");

        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Сохраняем пользователя в PostgreSQL
        const result = await pool.query(
            `INSERT INTO users
                (name, email, password, role, status,
                 verification_token_hash)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id`,
            [
                name,
                normalizedEmail,
                passwordHash,
                role || "Пользователь",
                "unverified",
                verificationTokenHash,
            ]
        );

        // Формируем ссылку подтверждения
        const verificationLink =
            `${process.env.SERVER_URL}/verify?token=${verificationToken}`;

        // Отправляем письмо асинхронно
        sendEmail(
            email,
            "Confirm your email",
            `Для подтверждения email перейдите по ссылке: ${verificationLink}`
        ).catch(error => {
            console.error("Email sending error:", error);
        });

        return res.status(201).json({
            message: "Регистрация успешна. Проверьте почту."
        });

    } catch (error) {
        console.error("Registration error:", error);

        // Обработка дублирующегося email
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Пользователь с таким email уже существует"
            });
        }

        return res.status(500).json({
            message: "Ошибка регистрации"
        });
    }
});

async function sendEmail(to, subject, text) {
    const message = [
        `From: ${process.env.EMAIL_USER}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "Content-Type: text/plain; charset=utf-8",
        "",
        text
    ].join("\n");

    const encodedMessage = Buffer
        .from(message)
        .toString("base64url");

    await gmail.users.messages.send({
        userId: "me",
        requestBody: {
            raw: encodedMessage
        }
    });
}

// Подтверждение email
app.get("/verify", async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).send("Отсутствует токен подтверждения");
        }

        // Получаем хеш токена из ссылки
        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Ищем пользователя по хешу токена
        const result = await pool.query(
            `SELECT id, status
             FROM users
             WHERE verification_token_hash = $1`,
            [verificationTokenHash]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(400).send("Ссылка недействительна");
        }

        // Активируем только неподтверждённого пользователя
        if (user.status === "unverified") {
            await pool.query(
                `UPDATE users
                 SET status = 'active'
                 WHERE id = $1`,
                [user.id]
            );
        }

        // Удаляем использованный токен
        await pool.query(
            `UPDATE users
             SET verification_token_hash = NULL
             WHERE id = $1`,
            [user.id]
        );

        res.send("Email успешно подтверждён!");

    } catch (error) {
        console.error("Verification error:", error);

        res.status(500).send("Ошибка подтверждения email");
    }
});

// Вход
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        // Ищем пользователя в PostgreSQL
        const result = await pool.query(
            `SELECT * FROM users WHERE email = $1`,
            [normalizedEmail]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                message: "Неверный логин или пароль"
            });
        }

        // Проверяем пароль
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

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

        // Обновляем дату последнего входа
        const updatedUser = await pool.query(
            `UPDATE users
             SET exact_date = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [user.id]
        );

        const loggedUser = updatedUser.rows[0];

        // Убираем пароль из ответа
        const {
            password: passwordHash,
            verification_token_hash,
            verification_token_expires,
            ...safeUser
        } = loggedUser;

        // Сохраняем ID пользователя в сессии
        req.session.userId = loggedUser.id;

        res.json({
            message: "Вход выполнен",
            user: safeUser
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Ошибка авторизации"
        });
    }
});

app.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Ошибка при выходе из системы"
            });
        }

        res.clearCookie("connect.sid", { path: "/" });
        res.status(200).json({ message: "Выход выполнен" });
    });
});

// Раздача frontend
app.use(express.static(path.join(__dirname, "../dist")));

// Возвращаем React-приложение для остальных GET-запросов
app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "../dist/index.html"));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


