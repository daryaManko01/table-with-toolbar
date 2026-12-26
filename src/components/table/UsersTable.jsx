import {useState} from 'react';
import Container from 'react-bootstrap/Container';
import Table from 'react-bootstrap/Table';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import InputGroup from 'react-bootstrap/InputGroup';
import useUsers from "../../hooks/useUsersState.jsx";
import {useNotification} from "../../context/NotificationContext.jsx";

// Формирование уникального ключа
function getUniqIdValue(user) {
    return `${user.id}_${user.email}`;
}

function UsersTable() {
    const [selectedIds, setSelectedIds] = useState([]);
    const [filter, setFilter] = useState('');

    const {showNotification} = useNotification();

    const {
        blockUsers,
        unblockUsers,
        deleteUsers,
        deleteUnverifiedUsers,
        users
    } = useUsers();

    // Фильтрация по имени или почте
    const filteredUsers = users.filter(
        (user) =>
            user.name.toLowerCase().includes(filter.toLowerCase()) ||
            user.email.toLowerCase().includes(filter.toLowerCase())
    ).sort((a, b) => a.email.localeCompare(b.email));

    // Количество выбранных пользователей в отфильтрованной таблице
    const selectedFilteredCount = filteredUsers.filter(
        (user) => selectedIds.includes(user.id)
    ).length;

    const isAllSelected =
        filteredUsers.length > 0 &&
        selectedFilteredCount === filteredUsers.length;

    // Выбор или снятие выбора со всех записей
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds((prev) => [
                ...new Set([
                    ...prev,
                    ...filteredUsers.map((user) => user.id)
                ])
            ]);
        } else {
            setSelectedIds((prev) =>
                prev.filter(
                    (id) => !filteredUsers.some((user) => user.id === id)
                )
            );
        }
    };

    // Выбор отдельной строки
    const handleSelectOne = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    // Заблокировать выбранных
    const handleBlock = async () => {
        try {
            await blockUsers(selectedIds);
            setSelectedIds([]);
            showNotification("Пользователи заблокированы");
        } catch (error) {
            showNotification("Не удалось заблокировать пользователей", "error");
        }
    };

    // Разблокировать выбранных
    const handleUnblock = async () => {
        try {
            await unblockUsers(selectedIds);
            setSelectedIds([]);
            showNotification("Пользователи разблокированы");
        } catch (error) {
            showNotification("Не удалось разблокировать пользователей", "error");
        }
    };

    // Удалить выбранных
    const handleDeleteSelected = async () => {
        try {
            await deleteUsers(selectedIds);
            setSelectedIds([]);
            showNotification("Пользователи удалены");
        } catch (error) {
            showNotification("Не удалось удалить пользователей", "error");
        }
    };

    // Удалить всех неподтвержденных
    const handleDeleteUnverified = async () => {
        try {
            await deleteUnverifiedUsers();

            setSelectedIds((prev) =>
                prev.filter(
                    (id) =>
                        users.find((user) => user.id === id)?.status !== 'unverified'
                )
            );

            showNotification("Неподтверждённые пользователи удалены");
        } catch (error) {
            showNotification("Не удалось удалить пользователей", "error");
        }
    };

    // Отображение статуса
    const renderStatus = (status) => {
        switch (status) {
            case 'active':
                return (
                    <span className="text-success fw-medium">
                        Активен
                    </span>
                );

            case 'blocked':
                return (
                    <span className="text-danger fw-medium">
                        Заблокирован
                    </span>
                );

            case 'unverified':
                return (
                    <span className="text-warning-emphasis fw-medium">
                        Не подтвержден
                    </span>
                );

            default:
                return status;
        }
    };

    const hasSelection = selectedIds.length > 0;

    return (
        <Container className="py-4">

            <div className="bg-white border rounded-2 shadow-sm">

                {/* Панель инструментов */}
                <div
                    className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border-bottom bg-light-subtle">

                    <div className="d-flex align-items-center gap-2">

                        {/* Заблокировать */}
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Заблокировать выбранных</Tooltip>}
                        >
                            <span>
                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    disabled={!hasSelection}
                                    onClick={handleBlock}
                                    className="d-flex align-items-center gap-1 fw-medium"
                                >
                                    <i className="bi bi-lock-fill"></i>
                                    Заблокировать
                                </Button>
                            </span>
                        </OverlayTrigger>

                        {/* Разблокировать */}
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Разблокировать выбранных</Tooltip>}
                        >
                            <span>
                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    disabled={!hasSelection}
                                    onClick={handleUnblock}
                                    aria-label="Разблокировать"
                                >
                                    <i className="bi bi-unlock-fill"></i>
                                </Button>
                            </span>
                        </OverlayTrigger>

                        {/* Удалить выбранных */}
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Удалить выбранных</Tooltip>}
                        >
                            <span>
                                <Button
                                    variant="outline-danger"
                                    size="sm"
                                    disabled={!hasSelection}
                                    onClick={handleDeleteSelected}
                                    aria-label="Удалить выбранных"
                                >
                                    <i className="bi bi-trash-fill"></i>
                                </Button>
                            </span>
                        </OverlayTrigger>

                        {/* Удалить неподтвержденных */}
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Удалить всех неподтвержденных</Tooltip>}
                        >
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={handleDeleteUnverified}
                                aria-label="Удалить неподтвержденных"
                            >
                                <i className="bi bi-person-x-fill"></i>
                            </Button>
                        </OverlayTrigger>

                    </div>

                    {/* Поле фильтра */}
                    <div style={{maxWidth: '240px', width: '100%'}}>
                        <InputGroup size="sm">

                            <InputGroup.Text className="bg-white border-end-0 text-muted">
                                <i className="bi bi-search"></i>
                            </InputGroup.Text>

                            <Form.Control
                                type="text"
                                placeholder="Фильтр..."
                                aria-label="Фильтр по имени или почте"
                                className="border-start-0 shadow-none"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            />

                        </InputGroup>
                    </div>

                </div>

                {/* Адаптивная таблица */}
                <div className="table-responsive">

                    <Table hover className="align-middle mb-0">

                        <thead className="table-light">
                            <tr>
                                <th scope="col">
                                    <Form.Check
                                        type="checkbox"
                                        checked={isAllSelected}
                                        onChange={handleSelectAll}
                                        aria-label="Выбрать всех"
                                    />
                                </th>

                                <th scope="col">Имя</th>
                                <th scope="col">Роль</th>
                                <th scope="col">Email</th>
                                <th scope="col">Статус</th>
                                <th scope="col">Последний вход</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.map((user) => (
                                <tr
                                    key={getUniqIdValue(user)}
                                    className={
                                        selectedIds.includes(user.id)
                                            ? 'table-primary'
                                            : ''
                                    }
                                >
                                    <td>
                                        <Form.Check
                                            type="checkbox"
                                            checked={selectedIds.includes(user.id)}
                                            onChange={() => handleSelectOne(user.id)}
                                            aria-label={`Выбрать ${user.name}`}
                                        />
                                    </td>

                                    <td className="fw-medium text-nowrap">
                                        {user.name}
                                    </td>

                                    <td>
                                        {user.role}
                                    </td>

                                    <td>
                                        {user.email}
                                    </td>

                                    <td>
                                        {renderStatus(user.status)}
                                    </td>

                                    <td>
                                        <span className="text-muted text-nowrap">
                                            {new Date(user.exactDate).toLocaleString("ru-RU", {
                                                day: "2-digit",
                                                month: "2-digit",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </span>
                                    </td>

                                </tr>
                            ))}

                            {/* Если пользователи не найдены */}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center text-muted py-4"
                                    >
                                        Пользователи не найдены
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </Table>
                </div>
            </div>
        </Container>
    );
}

export default UsersTable;