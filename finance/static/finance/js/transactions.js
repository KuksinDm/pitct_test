// Транзакции
let currentPage = 1;
let currentFilters = {};
let transactionModal;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    // Инициализация модального окна
    transactionModal = new bootstrap.Modal(document.getElementById('transactionModal'));
    
    // Загрузка справочников для фильтров
    await loadFiltersData();
    
    // Загрузка транзакций
    await loadTransactions();
    
    // Обработчик формы фильтров
    document.getElementById('filterForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        currentPage = 1;
        await loadTransactions();
    });
    
    // Обработчик формы транзакции
    document.getElementById('transactionForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveTransaction();
    });
    
    // Каскадные фильтры в форме
    setupCascadeFilters();
    
    // Каскадные фильтры в фильтрах таблицы
    setupTableFilters();
});

// Загрузка данных для фильтров
async function loadFiltersData() {
    try {
        const [statuses, types, allCategories, allSubcategories] = await Promise.all([
            API.loadStatuses(),
            API.loadTransactionTypes(),
            API.loadCategories(),
            API.loadSubcategories()
        ]);
        
        // Для фильтров - загружаем всё
        UI.populateSelect(document.getElementById('filterStatus'), statuses, 'id', 'name', 'Все');
        UI.populateSelect(document.getElementById('filterType'), types, 'id', 'name', 'Все');
        UI.populateSelect(document.getElementById('filterCategory'), allCategories, 'id', 'name', 'Все');
        UI.populateSelect(document.getElementById('filterSubcategory'), allSubcategories, 'id', 'name', 'Все');
        
        // Для формы - только базовые
        UI.populateSelect(document.getElementById('status'), statuses);
        UI.populateSelect(document.getElementById('transactionType'), types);
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        UI.showAlert('Ошибка загрузки справочников', 'danger');
    }
}

// Настройка каскадных фильтров в форме
function setupCascadeFilters() {
    const typeSelect = document.getElementById('transactionType');
    const categorySelect = document.getElementById('category');
    const subcategorySelect = document.getElementById('subcategory');
    
    // При выборе типа - загружаем категории
    typeSelect.addEventListener('change', async () => {
        const typeId = typeSelect.value;
        categorySelect.disabled = !typeId;
        subcategorySelect.disabled = true;
        subcategorySelect.innerHTML = '<option value="">Сначала выберите категорию</option>';
        
        if (typeId) {
            const categories = await API.loadCategories(typeId);
            UI.populateSelect(categorySelect, categories, 'id', 'name', 'Выберите категорию');
        } else {
            categorySelect.innerHTML = '<option value="">Сначала выберите тип</option>';
        }
    });
    
    // При выборе категории - загружаем подкатегории
    categorySelect.addEventListener('change', async () => {
        const categoryId = categorySelect.value;
        subcategorySelect.disabled = !categoryId;
        
        if (categoryId) {
            const subcategories = await API.loadSubcategories(categoryId);
            UI.populateSelect(subcategorySelect, subcategories, 'id', 'name', 'Выберите подкатегорию');
        } else {
            subcategorySelect.innerHTML = '<option value="">Сначала выберите категорию</option>';
        }
    });
}

// Настройка фильтров в таблице
function setupTableFilters() {
    const filterType = document.getElementById('filterType');
    const filterCategory = document.getElementById('filterCategory');
    const filterSubcategory = document.getElementById('filterSubcategory');
    
    // При выборе типа в фильтре - загружаем категории
    filterType.addEventListener('change', async () => {
        const typeId = filterType.value;
        filterSubcategory.innerHTML = '<option value="">Все</option>';
        
        if (typeId) {
            const categories = await API.loadCategories(typeId);
            UI.populateSelect(filterCategory, categories, 'id', 'name', 'Все');
        } else {
            filterCategory.innerHTML = '<option value="">Все</option>';
        }
    });
    
    // При выборе категории в фильтре - загружаем подкатегории
    filterCategory.addEventListener('change', async () => {
        const categoryId = filterCategory.value;
        
        if (categoryId) {
            const subcategories = await API.loadSubcategories(categoryId);
            UI.populateSelect(filterSubcategory, subcategories, 'id', 'name', 'Все');
        } else {
            filterSubcategory.innerHTML = '<option value="">Все</option>';
        }
    });
}

// Загрузка транзакций
async function loadTransactions() {
    try {
        const form = document.getElementById('filterForm');
        const formData = new FormData(form);
        
        // Формируем параметры запроса
        const params = new URLSearchParams();
        params.append('page', currentPage);
        
        for (const [key, value] of formData.entries()) {
            if (value) {
                params.append(key, value);
            }
        }
        
        const data = await API.request(`/transactions/?${params.toString()}`);
        renderTransactions(data.results || []);
        renderPagination(data);
    } catch (error) {
        console.error('Ошибка загрузки транзакций:', error);
        UI.showAlert('Ошибка загрузки транзакций', 'danger');
    }
}

// Отрисовка транзакций
function renderTransactions(transactions) {
    const tbody = document.getElementById('transactionsTable');
    
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Нет данных</td></tr>';
        return;
    }
    
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td>${UI.formatDate(t.date)}</td>
            <td>${t.transaction_type_name}</td>
            <td>${t.status_name}</td>
            <td>${t.category_name}</td>
            <td>${t.subcategory_name}</td>
            <td class="amount-cell">${UI.formatAmount(t.signed_amount)}</td>
            <td>${t.comment || '-'}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editTransaction(${t.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTransaction(${t.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Отрисовка пагинации
function renderPagination(data) {
    const pagination = document.getElementById('pagination');
    
    if (!data.next && !data.previous) {
        pagination.innerHTML = '';
        return;
    }
    
    const totalPages = Math.ceil(data.count / 20);
    
    let html = '<ul class="pagination">';
    
    // Кнопка "Назад"
    html += `
        <li class="page-item ${!data.previous ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">Назад</a>
        </li>
    `;
    
    // Номера страниц
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
    }
    
    // Кнопка "Вперед"
    html += `
        <li class="page-item ${!data.next ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">Вперед</a>
        </li>
    `;
    
    html += '</ul>';
    pagination.innerHTML = html;
}

// Смена страницы
async function changePage(page) {
    currentPage = page;
    await loadTransactions();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Открыть модальное окно для создания
function openTransactionModal() {
    document.getElementById('modalTitle').textContent = 'Добавить запись';
    document.getElementById('transactionForm').reset();
    document.getElementById('transactionId').value = '';
    
    // Устанавливаем сегодняшнюю дату
    document.getElementById('date').valueAsDate = new Date();
    
    // Сбрасываем каскадные селекты
    document.getElementById('category').disabled = true;
    document.getElementById('subcategory').disabled = true;
    
    transactionModal.show();
}

// Редактировать транзакцию
async function editTransaction(id) {
    try {
        const transaction = await API.request(`/transactions/${id}/`);
        
        document.getElementById('modalTitle').textContent = 'Редактировать запись';
        document.getElementById('transactionId').value = transaction.id;
        document.getElementById('date').value = transaction.date;
        document.getElementById('status').value = transaction.status;
        document.getElementById('transactionType').value = transaction.transaction_type;
        document.getElementById('amount').value = transaction.amount;
        document.getElementById('comment').value = transaction.comment || '';
        
        // Загружаем и устанавливаем категорию
        const categories = await API.loadCategories(transaction.transaction_type);
        UI.populateSelect(document.getElementById('category'), categories, 'id', 'name', 'Выберите категорию');
        document.getElementById('category').disabled = false;
        document.getElementById('category').value = transaction.category;
        
        // Загружаем и устанавливаем подкатегорию
        const subcategories = await API.loadSubcategories(transaction.category);
        UI.populateSelect(document.getElementById('subcategory'), subcategories, 'id', 'name', 'Выберите подкатегорию');
        document.getElementById('subcategory').disabled = false;
        document.getElementById('subcategory').value = transaction.subcategory;
        
        transactionModal.show();
    } catch (error) {
        console.error('Ошибка загрузки транзакции:', error);
        UI.showAlert('Ошибка загрузки транзакции', 'danger');
    }
}

// Сохранить транзакцию
async function saveTransaction() {
    try {
        const id = document.getElementById('transactionId').value;
        const data = {
            date: document.getElementById('date').value,
            status: parseInt(document.getElementById('status').value),
            transaction_type: parseInt(document.getElementById('transactionType').value),
            category: parseInt(document.getElementById('category').value),
            subcategory: parseInt(document.getElementById('subcategory').value),
            amount: parseFloat(document.getElementById('amount').value),
            comment: document.getElementById('comment').value
        };
        
        if (id) {
            // Обновление
            await API.request(`/transactions/${id}/`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            UI.showAlert('Транзакция успешно обновлена', 'success');
        } else {
            // Создание
            await API.request('/transactions/', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            UI.showAlert('Транзакция успешно создана', 'success');
        }
        
        transactionModal.hide();
        await loadTransactions();
    } catch (error) {
        console.error('Ошибка сохранения транзакции:', error);
        
        // Показываем детальные ошибки валидации
        if (error && typeof error === 'object') {
            const errors = Object.entries(error).map(([field, messages]) => {
                const fieldName = {
                    date: 'Дата',
                    status: 'Статус',
                    transaction_type: 'Тип операции',
                    category: 'Категория',
                    subcategory: 'Подкатегория',
                    amount: 'Сумма',
                    comment: 'Комментарий'
                }[field] || field;
                
                return `${fieldName}: ${Array.isArray(messages) ? messages.join(', ') : messages}`;
            }).join('<br>');
            
            UI.showAlert(errors, 'danger');
        } else {
            UI.showAlert('Ошибка сохранения транзакции', 'danger');
        }
    }
}

// Удалить транзакцию
async function deleteTransaction(id) {
    if (!UI.confirmDelete()) return;
    
    try {
        await API.request(`/transactions/${id}/`, {
            method: 'DELETE'
        });
        UI.showAlert('Транзакция успешно удалена', 'success');
        await loadTransactions();
    } catch (error) {
        console.error('Ошибка удаления транзакции:', error);
        UI.showAlert('Ошибка удаления транзакции', 'danger');
    }
}

// Сбросить фильтры
function resetFilters() {
    document.getElementById('filterForm').reset();
    currentPage = 1;
    loadTransactions();
}

