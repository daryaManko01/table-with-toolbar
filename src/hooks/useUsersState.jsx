import {useState} from "react";

function useUsers() {
    // Тестовые данные
    const INITIAL_USERS = [
        {
            id: 1,
            name: 'Алексей Смирнов',
            role: 'Разработчик',
            email: 'a.smirnov@example.com',
            status: 'active',
            exactDate: '23 дек 2026, 19:40'
        },
        {
            id: 2,
            name: 'Елена Ковалева',
            role: 'Менеджер проектов',
            email: 'e.kovaleva@example.com',
            status: 'active',
            exactDate: '23 дек 2026, 19:45'
        },
        {
            id: 3,
            name: 'Нина Симонова',
            role: 'Аналитик',
            email: 'n.simonova@example.com',
            status: 'blocked',
            exactDate: '02 дек 2026, 14:15'
        },
        {
            id: 4,
            name: 'Дмитрий Волков',
            role: 'Дизайнер',
            email: 'd.volkov@example.com',
            status: 'unverified',
            exactDate: '23 дек 2026, 17:30'
        }
    ];
    const [users, setUsers] = useState(INITIAL_USERS);

    function blockUsers (selectedIds) {
        setUsers((prev) =>
            prev.map((user) =>
                selectedIds.includes(user.id)
                    ? { ...user, status: 'blocked' }
                    : user
            )
        );
    }

    function unblockUsers(selectedIds) {
        setUsers((prev) =>
            prev.map((user) =>
                selectedIds.includes(user.id)
                    ? {...user, status: 'active'}
                    : user
            )
        );
    }

    function deleteUsers(selectedIds) {
        setUsers((prev) =>
            prev.filter((user) => !selectedIds.includes(user.id))
        );

    }

    function deleteUnverifiedUsers() {
        setUsers((prev) =>
            prev.filter((user) => user.status !== 'unverified')
        );
    }

    return {
        blockUsers,
        unblockUsers,
        deleteUsers,
        deleteUnverifiedUsers,
        users,
    }
}

export default useUsers;