// Базовая конфигурация API
const API_BASE = '/api/v1';

// Получение CSRF токена из cookies
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// API запросы
async function apiRequest(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')
        },
        credentials: 'same-origin'
    };

    const response = await fetch(API_BASE + url, {
        ...defaultOptions,
        ...options,
        headers: { ...defaultOptions.headers, ...options.headers }
    });

    if (!response.ok) {
        const error = await response.json();
        throw error;
    }

    // Если статус 204 (No Content) - возвращаем null
    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Показать уведомление
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}

// Форматирование суммы
function formatAmount(signedAmount) {
    const isPositive = signedAmount >= 0;
    const formatted = new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB'
    }).format(Math.abs(signedAmount));
    
    const className = isPositive ? 'amount-positive' : 'amount-negative';
    const sign = isPositive ? '+' : '-';
    return `<span class="${className}">${sign}${formatted}</span>`;
}

// Загрузка справочников
async function loadStatuses() {
    const data = await apiRequest('/statuses/?page_size=1000');
    return data.results || data;
}

async function loadTransactionTypes() {
    const data = await apiRequest('/transaction-types/?page_size=1000');
    return data.results || data;
}

async function loadCategories(typeId = null) {
    let url = '/categories/?page_size=1000';
    if (typeId) url += `&transaction_type=${typeId}`;
    const data = await apiRequest(url);
    return data.results || data;
}

async function loadSubcategories(categoryId = null) {
    let url = '/subcategories/?page_size=1000';
    if (categoryId) url += `&category=${categoryId}`;
    const data = await apiRequest(url);
    return data.results || data;
}

// Заполнение select
function populateSelect(selectElement, items, valueKey = 'id', textKey = 'name', placeholder = 'Выберите...') {
    selectElement.innerHTML = `<option value="">${placeholder}</option>`;
    items.forEach(item => {
        const option = document.createElement('option');
        option.value = item[valueKey];
        option.textContent = item[textKey];
        selectElement.appendChild(option);
    });
}

// Подтверждение удаления
function confirmDelete(message = 'Вы уверены, что хотите удалить эту запись?') {
    return confirm(message);
}

// Экспорт функций в глобальную область
window.API = {
    request: apiRequest,
    loadStatuses,
    loadTransactionTypes,
    loadCategories,
    loadSubcategories
};

window.UI = {
    showAlert,
    formatDate,
    formatAmount,
    populateSelect,
    confirmDelete
};

