let allRoles = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadCurrentUser();

    if (document.getElementById('users-table-body')) {
        await loadRoles();
        await loadUsersTable();
        setupNewUserForm();
        setupEditUserForm();
        setupDeleteUserForm();
    }
});

// 1. Загрузка текущего пользователя (для navbar и страницы /user)
async function loadCurrentUser() {
    const response = await fetch('/api/user');
    if (!response.ok) return;
    const user = await response.json();

    const rolesText = formatRoles(user.roles);
    document.getElementById('header-email').textContent = user.email;
    document.getElementById('header-roles').textContent = rolesText;

    const userTableBody = document.getElementById('user-info-body');
    if (userTableBody) {
        userTableBody.innerHTML = `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.lastName}</td>
                <td>${user.age}</td>
                <td>${user.email}</td>
                <td>${rolesText}</td>
            </tr>
        `;
    }
}

// 2. Загрузка всех ролей для выпадающих списков
async function loadRoles() {
    const response = await fetch('/api/admin/roles');
    allRoles = await response.json();

    const newRolesSelect = document.getElementById('new-roles');
    const editRolesSelect = document.getElementById('edit-roles');

    newRolesSelect.innerHTML = '';
    editRolesSelect.innerHTML = '';

    allRoles.forEach(role => {
        const label = role.name.replace('ROLE_', '');
        newRolesSelect.add(new Option(label, role.id));
        editRolesSelect.add(new Option(label, role.id));
    });
}

// 3. Отрисовка таблицы всех пользователей
async function loadUsersTable() {
    const response = await fetch('/api/admin/users');
    const users = await response.json();

    const tbody = document.getElementById('users-table-body');
    tbody.innerHTML = '';

    users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td>
            <td>${u.name}</td>
            <td>${u.lastName}</td>
            <td>${u.age}</td>
            <td>${u.email}</td>
            <td>${formatRoles(u.roles)}</td>
            <td>
                <button type="button" class="btn btn-info btn-sm text-white" onclick="openEditModal(${u.id})">
                    Edit
                </button>
            </td>
            <td>
                <button type="button" class="btn btn-danger btn-sm" onclick="openDeleteModal(${u.id})">
                    Delete
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 4. Создание нового пользователя (без перезагрузки страницы)
function setupNewUserForm() {
    const form = document.getElementById('new-user-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            name: document.getElementById('new-name').value,
            lastName: document.getElementById('new-lastName').value,
            age: Number(document.getElementById('new-age').value),
            email: document.getElementById('new-email').value,
            password: document.getElementById('new-password').value,
            roles: getSelectedRoles('new-roles')
        };

        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            form.reset();
            $('#users-table-tab').tab('show');
            await loadUsersTable();
        }
    });
}

// 5. Открытие и отправка модального окна Edit
async function openEditModal(id) {
    const response = await fetch(`/api/admin/users/${id}`);
    const user = await response.json();

    document.getElementById('edit-id').value = user.id;
    document.getElementById('edit-name').value = user.name;
    document.getElementById('edit-lastName').value = user.lastName;
    document.getElementById('edit-age').value = user.age;
    document.getElementById('edit-email').value = user.email;
    document.getElementById('edit-password').value = '';

    const userRoleIds = user.roles.map(r => r.id);
    const editRolesSelect = document.getElementById('edit-roles');
    Array.from(editRolesSelect.options).forEach(option => {
        option.selected = userRoleIds.includes(Number(option.value));
    });

    $('#editModal').modal('show');
}

function setupEditUserForm() {
    const form = document.getElementById('edit-user-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            id: Number(document.getElementById('edit-id').value),
            name: document.getElementById('edit-name').value,
            lastName: document.getElementById('edit-lastName').value,
            age: Number(document.getElementById('edit-age').value),
            email: document.getElementById('edit-email').value,
            password: document.getElementById('edit-password').value,
            roles: getSelectedRoles('edit-roles')
        };

        const response = await fetch('/api/admin/users', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            $('#editModal').modal('hide');
            await loadUsersTable();
            await loadCurrentUser();
        }
    });
}

// 6. Открытие и отправка модального окна Delete
async function openDeleteModal(id) {
    const response = await fetch(`/api/admin/users/${id}`);
    const user = await response.json();

    document.getElementById('delete-id').value = user.id;
    document.getElementById('delete-name').value = user.name;
    document.getElementById('delete-lastName').value = user.lastName;
    document.getElementById('delete-age').value = user.age;
    document.getElementById('delete-email').value = user.email;

    const deleteRolesSelect = document.getElementById('delete-roles');
    deleteRolesSelect.innerHTML = '';
    user.roles.forEach(role => {
        deleteRolesSelect.add(new Option(role.name.replace('ROLE_', ''), role.id));
    });

    $('#deleteModal').modal('show');
}

function setupDeleteUserForm() {
    const form = document.getElementById('delete-user-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('delete-id').value;

        const response = await fetch(`/api/admin/users/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            $('#deleteModal').modal('hide');
            await loadUsersTable();
        }
    });
}

// Вспомогательные функции
function getSelectedRoles(selectId) {
    const select = document.getElementById(selectId);
    return Array.from(select.selectedOptions).map(opt => {
        const roleId = Number(opt.value);
        return allRoles.find(r => r.id === roleId);
    });
}

function formatRoles(roles) {
    if (!roles) return '';
    return roles
        .map(r => r.name.replace('ROLE_', ''))
        .sort()
        .join(' ');
}
