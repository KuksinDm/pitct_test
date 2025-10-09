// Управление справочниками
let allTransactionTypes = [];

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    await loadAllReferences();
});

// Загрузка всех справочников
async function loadAllReferences() {
    try {
        await Promise.all([
            loadStatusesReference(),
            loadTypesReference(),
            loadCategoriesReference(),
            loadSubcategoriesReference()
        ]);
    } catch (error) {
        console.error('Ошибка загрузки справочников:', error);
        UI.showAlert('Ошибка загрузки справочников', 'danger');
    }
}

// === СТАТУСЫ ===

async function loadStatusesReference() {
    const statuses = await API.loadStatuses();
    const list = document.getElementById('statusList');
    
    if (statuses.length === 0) {
        list.innerHTML = '<li class="list-group-item text-muted">Нет статусов</li>';
        return;
    }
    
    list.innerHTML = statuses.map(item => `
        <li class="list-group-item reference-item">
            <span>${item.name}</span>
            <div class="reference-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editStatus(${item.id}, '${item.name.replace(/'/g, "\\'")}')">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteStatus(${item.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

function openStatusModal(id = null, name = '') {
    const modalHtml = `
        <div class="modal fade" id="statusModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${id ? 'Редактировать' : 'Добавить'} статус</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form id="statusForm">
                        <div class="modal-body">
                            <input type="hidden" id="statusId" value="${id || ''}">
                            <div class="mb-3">
                                <label class="form-label">Название <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="statusName" value="${name}" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
                            <button type="submit" class="btn btn-primary">Сохранить</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    const container = document.getElementById('modalContainer');
    container.innerHTML = modalHtml;
    
    const modal = new bootstrap.Modal(document.getElementById('statusModal'));
    
    document.getElementById('statusForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveStatus();
        modal.hide();
    });
    
    modal.show();
}

async function saveStatus() {
    try {
        const id = document.getElementById('statusId').value;
        const data = {
            name: document.getElementById('statusName').value
        };
        
        if (id) {
            await API.request(`/statuses/${id}/`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            UI.showAlert('Статус успешно обновлен', 'success');
        } else {
            await API.request('/statuses/', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            UI.showAlert('Статус успешно создан', 'success');
        }
        
        await loadStatusesReference();
    } catch (error) {
        console.error('Ошибка сохранения статуса:', error);
        UI.showAlert('Ошибка сохранения статуса', 'danger');
    }
}

function editStatus(id, name) {
    openStatusModal(id, name);
}

async function deleteStatus(id) {
    if (!UI.confirmDelete('Вы уверены, что хотите удалить этот статус?')) return;
    
    try {
        await API.request(`/statuses/${id}/`, {
            method: 'DELETE'
        });
        UI.showAlert('Статус успешно удален', 'success');
        await loadStatusesReference();
    } catch (error) {
        console.error('Ошибка удаления статуса:', error);
        UI.showAlert('Ошибка удаления статуса. Возможно, он используется в транзакциях.', 'danger');
    }
}

// === ТИПЫ ОПЕРАЦИЙ ===

async function loadTypesReference() {
    const types = await API.loadTransactionTypes();
    allTransactionTypes = types;
    const list = document.getElementById('typeList');
    
    if (types.length === 0) {
        list.innerHTML = '<li class="list-group-item text-muted">Нет типов операций</li>';
        return;
    }
    
    list.innerHTML = types.map(item => {
        const directionBadge = item.direction === 'IN' 
            ? '<span class="badge bg-success">Доход</span>' 
            : '<span class="badge bg-danger">Расход</span>';
        
        return `
            <li class="list-group-item reference-item">
                <span>${item.name} ${directionBadge}</span>
                <div class="reference-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="editType(${item.id}, '${item.name.replace(/'/g, "\\'")}', '${item.direction}')">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteType(${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </li>
        `;
    }).join('');
}

function openTypeModal(id = null, name = '', direction = 'IN') {
    const modalHtml = `
        <div class="modal fade" id="typeModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${id ? 'Редактировать' : 'Добавить'} тип операции</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form id="typeForm">
                        <div class="modal-body">
                            <input type="hidden" id="typeId" value="${id || ''}">
                            <div class="mb-3">
                                <label class="form-label">Название <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="typeName" value="${name}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Направление <span class="text-danger">*</span></label>
                                <select class="form-select" id="typeDirection" required>
                                    <option value="IN" ${direction === 'IN' ? 'selected' : ''}>Доход</option>
                                    <option value="OUT" ${direction === 'OUT' ? 'selected' : ''}>Расход</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
                            <button type="submit" class="btn btn-primary">Сохранить</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    const container = document.getElementById('modalContainer');
    container.innerHTML = modalHtml;
    
    const modal = new bootstrap.Modal(document.getElementById('typeModal'));
    
    document.getElementById('typeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveType();
        modal.hide();
    });
    
    modal.show();
}

async function saveType() {
    try {
        const id = document.getElementById('typeId').value;
        const data = {
            name: document.getElementById('typeName').value,
            direction: document.getElementById('typeDirection').value
        };
        
        if (id) {
            await API.request(`/transaction-types/${id}/`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            UI.showAlert('Тип операции успешно обновлен', 'success');
        } else {
            await API.request('/transaction-types/', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            UI.showAlert('Тип операции успешно создан', 'success');
        }
        
        await loadTypesReference();
        await loadCategoriesReference();
    } catch (error) {
        console.error('Ошибка сохранения типа операции:', error);
        UI.showAlert('Ошибка сохранения типа операции', 'danger');
    }
}

function editType(id, name, direction) {
    openTypeModal(id, name, direction);
}

async function deleteType(id) {
    if (!UI.confirmDelete('Вы уверены, что хотите удалить этот тип операции?')) return;
    
    try {
        await API.request(`/transaction-types/${id}/`, {
            method: 'DELETE'
        });
        UI.showAlert('Тип операции успешно удален', 'success');
        await loadTypesReference();
        await loadCategoriesReference();
    } catch (error) {
        console.error('Ошибка удаления типа операции:', error);
        UI.showAlert('Ошибка удаления типа операции. Возможно, он используется в транзакциях или категориях.', 'danger');
    }
}

// === КАТЕГОРИИ ===

async function loadCategoriesReference() {
    const categories = await API.loadCategories();
    const list = document.getElementById('categoryList');
    
    if (categories.length === 0) {
        list.innerHTML = '<li class="list-group-item text-muted">Нет категорий</li>';
        return;
    }
    
    list.innerHTML = categories.map(item => `
        <li class="list-group-item reference-item">
            <span>${item.name} <small class="text-muted">(${item.transaction_type_name})</small></span>
            <div class="reference-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editCategory(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.transaction_type})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteCategory(${item.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

function openCategoryModal(id = null, name = '', typeId = '') {
    const typeOptions = allTransactionTypes.map(t => 
        `<option value="${t.id}" ${t.id === typeId ? 'selected' : ''}>${t.name}</option>`
    ).join('');
    
    const modalHtml = `
        <div class="modal fade" id="categoryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${id ? 'Редактировать' : 'Добавить'} категорию</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form id="categoryForm">
                        <div class="modal-body">
                            <input type="hidden" id="categoryId" value="${id || ''}">
                            <div class="mb-3">
                                <label class="form-label">Тип операции <span class="text-danger">*</span></label>
                                <select class="form-select" id="categoryType" required>
                                    <option value="">Выберите тип</option>
                                    ${typeOptions}
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Название <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="categoryName" value="${name}" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
                            <button type="submit" class="btn btn-primary">Сохранить</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    const container = document.getElementById('modalContainer');
    container.innerHTML = modalHtml;
    
    const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
    
    document.getElementById('categoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveCategory();
        modal.hide();
    });
    
    modal.show();
}

async function saveCategory() {
    try {
        const id = document.getElementById('categoryId').value;
        const data = {
            name: document.getElementById('categoryName').value,
            transaction_type: parseInt(document.getElementById('categoryType').value)
        };
        
        if (id) {
            await API.request(`/categories/${id}/`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            UI.showAlert('Категория успешно обновлена', 'success');
        } else {
            await API.request('/categories/', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            UI.showAlert('Категория успешно создана', 'success');
        }
        
        await loadCategoriesReference();
        await loadSubcategoriesReference();
    } catch (error) {
        console.error('Ошибка сохранения категории:', error);
        UI.showAlert('Ошибка сохранения категории', 'danger');
    }
}

function editCategory(id, name, typeId) {
    openCategoryModal(id, name, typeId);
}

async function deleteCategory(id) {
    if (!UI.confirmDelete('Вы уверены, что хотите удалить эту категорию?')) return;
    
    try {
        await API.request(`/categories/${id}/`, {
            method: 'DELETE'
        });
        UI.showAlert('Категория успешно удалена', 'success');
        await loadCategoriesReference();
        await loadSubcategoriesReference();
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        UI.showAlert('Ошибка удаления категории. Возможно, она используется в транзакциях или подкатегориях.', 'danger');
    }
}

// === ПОДКАТЕГОРИИ ===

async function loadSubcategoriesReference() {
    const subcategories = await API.loadSubcategories();
    const list = document.getElementById('subcategoryList');
    
    if (subcategories.length === 0) {
        list.innerHTML = '<li class="list-group-item text-muted">Нет подкатегорий</li>';
        return;
    }
    
    list.innerHTML = subcategories.map(item => `
        <li class="list-group-item reference-item">
            <span>${item.name} <small class="text-muted">(${item.category_name})</small></span>
            <div class="reference-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="editSubcategory(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.category})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteSubcategory(${item.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

async function openSubcategoryModal(id = null, name = '', categoryId = '') {
    const categories = await API.loadCategories();
    const categoryOptions = categories.map(c => 
        `<option value="${c.id}" ${c.id === categoryId ? 'selected' : ''}>${c.name} (${c.transaction_type_name})</option>`
    ).join('');
    
    const modalHtml = `
        <div class="modal fade" id="subcategoryModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${id ? 'Редактировать' : 'Добавить'} подкатегорию</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <form id="subcategoryForm">
                        <div class="modal-body">
                            <input type="hidden" id="subcategoryId" value="${id || ''}">
                            <div class="mb-3">
                                <label class="form-label">Категория <span class="text-danger">*</span></label>
                                <select class="form-select" id="subcategoryCategory" required>
                                    <option value="">Выберите категорию</option>
                                    ${categoryOptions}
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Название <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="subcategoryName" value="${name}" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
                            <button type="submit" class="btn btn-primary">Сохранить</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    const container = document.getElementById('modalContainer');
    container.innerHTML = modalHtml;
    
    const modal = new bootstrap.Modal(document.getElementById('subcategoryModal'));
    
    document.getElementById('subcategoryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveSubcategory();
        modal.hide();
    });
    
    modal.show();
}

async function saveSubcategory() {
    try {
        const id = document.getElementById('subcategoryId').value;
        const data = {
            name: document.getElementById('subcategoryName').value,
            category: parseInt(document.getElementById('subcategoryCategory').value)
        };
        
        if (id) {
            await API.request(`/subcategories/${id}/`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            UI.showAlert('Подкатегория успешно обновлена', 'success');
        } else {
            await API.request('/subcategories/', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            UI.showAlert('Подкатегория успешно создана', 'success');
        }
        
        await loadSubcategoriesReference();
    } catch (error) {
        console.error('Ошибка сохранения подкатегории:', error);
        UI.showAlert('Ошибка сохранения подкатегории', 'danger');
    }
}

function editSubcategory(id, name, categoryId) {
    openSubcategoryModal(id, name, categoryId);
}

async function deleteSubcategory(id) {
    if (!UI.confirmDelete('Вы уверены, что хотите удалить эту подкатегорию?')) return;
    
    try {
        await API.request(`/subcategories/${id}/`, {
            method: 'DELETE'
        });
        UI.showAlert('Подкатегория успешно удалена', 'success');
        await loadSubcategoriesReference();
    } catch (error) {
        console.error('Ошибка удаления подкатегории:', error);
        UI.showAlert('Ошибка удаления подкатегории. Возможно, она используется в транзакциях.', 'danger');
    }
}

