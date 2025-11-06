// Variable global para almacenar los datos del menú
let menuData = [];
let nextId = 1;

// Función para cargar el JSON del menú
async function loadMenuData() {
    try {
        const response = await fetch('menu-data.json');
        const data = await response.json();
        menuData = data.menu;
        nextId = Math.max(...menuData.map(item => item.id), 0) + 1;
        
        // Cargar datos guardados en localStorage si existen
        const savedData = localStorage.getItem('menuData');
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            menuData = parsedData.menu || parsedData;
            nextId = Math.max(...menuData.map(item => item.id), 0) + 1;
        }
        
        renderMenu();
        renderMenuList();
        
        // Mostrar el primer elemento del menú por defecto
        if (menuData.length > 0) {
            const firstMenuItem = document.querySelector('.menu-link');
            if (firstMenuItem) {
                firstMenuItem.classList.add('active');
            }
            handleMenuClick(menuData[0]);
        }
    } catch (error) {
        console.error('Error cargando el menú:', error);
        // Fallback en caso de error
        loadDefaultData();
    }
}

// Función para cargar datos por defecto
function loadDefaultData() {
    menuData = [
        {
            id: 1,
            name: "Inicio",
            link: "/inicio",
            content: {
                title: "Bienvenido",
                description: "Error cargando el menú. Contenido por defecto."
            }
        }
    ];
    nextId = 2;
    renderMenu();
    renderMenuList();
    if (menuData.length > 0) {
        handleMenuClick(menuData[0]);
    }
}

// Función para generar el menú
function renderMenu() {
    const menuContainer = document.getElementById('mainMenu');
    menuContainer.innerHTML = '';

    menuData.forEach(item => {
        const menuItem = document.createElement('li');
        menuItem.className = 'menu-item';
        
        const link = document.createElement('a');
        link.className = 'menu-link';
        link.textContent = item.name;
        
        // Evento para manejar clics en el menú
        link.addEventListener('click', () => {
            handleMenuClick(item);
            setActiveMenuItem(link);
        });
        
        menuItem.appendChild(link);
        menuContainer.appendChild(menuItem);
    });
}

// Establecer elemento activo en el menú
function setActiveMenuItem(activeLink) {
    // Remover clase active de todos los elementos
    document.querySelectorAll('.menu-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Agregar clase active al elemento clickeado
    activeLink.classList.add('active');
}

// Función para generar el contenido basado en la estructura JSON
function generateContent(content) {
    let html = '';
    
    if (content.title) {
        html += `<h2>${content.title}</h2>`;
    }
    
    if (content.description) {
        html += `<p>${content.description}</p>`;
    }
    
    // Secciones con tarjetas
    if (content.sections && content.sections.length > 0) {
        html += '<div class="feature-grid">';
        content.sections.forEach(section => {
            html += `
                <div class="feature-card">
                    <h3>${section.title}</h3>
                    <p>${section.content}</p>
                </div>
            `;
        });
        html += '</div>';
    }
    
    // Información de contacto
    if (content.contactInfo) {
        html += `
            <div class="contact-info">
                <h3>Información de Contacto</h3>
                <p><strong>Teléfono:</strong> ${content.contactInfo.telefono}</p>
                <p><strong>Email:</strong> ${content.contactInfo.email}</p>
                <p><strong>Dirección:</strong> ${content.contactInfo.direccion}</p>
                <p><strong>Horario:</strong> ${content.contactInfo.horario}</p>
            </div>
        `;
    }
    
    // Footer del contenido
    if (content.footer) {
        html += `<div class="content-footer">${content.footer}</div>`;
    }
    
    return html;
}

// Manejar clic en elementos del menú
function handleMenuClick(item) {
    const contentDisplay = document.getElementById('content-display');
    
    let contentHTML = '';
    
    if (item.id === 1) {
        // Página de inicio con diseño especial
        contentHTML = `
            <div class="welcome-section">
                <h1>${item.content.title}</h1>
                <p>${item.content.description}</p>
                ${item.content.sections ? `
                <div class="feature-grid">
                    ${item.content.sections.map(section => `
                        <div class="feature-card">
                            <h3>${section.title}</h3>
                            <p>${section.content}</p>
                        </div>
                    `).join('')}
                </div>
                ` : ''}
            </div>
        `;
    } else {
        // Otras páginas
        contentHTML = `
            <div class="content-section">
                ${generateContent(item.content)}
            </div>
        `;
    }
    
    contentDisplay.innerHTML = `
        <div class="page-content">
            ${contentHTML}
        </div>
    `;
}

// Mostrar/ocultar panel de administración
function toggleAdminPanel() {
    const adminForm = document.getElementById('adminForm');
    adminForm.classList.toggle('show');
}

// Renderizar lista de menús en el panel de administración
function renderMenuList() {
    const container = document.getElementById('menuItems');
    
    if (menuData.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <p>No hay menús creados todavía</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    menuData.forEach(item => {
        const row = document.createElement('div');
        row.className = 'menu-item-row';
        
        row.innerHTML = `
            <div class="menu-item-info">
                <strong>${item.name}</strong> - <code>${item.link}</code>
                <br>
                <small>Título: ${item.content.title}</small>
            </div>
            <div class="menu-item-actions">
                <button class="btn-edit" onclick="editMenuItem(${item.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-danger" onclick="deleteMenuItem(${item.id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        `;
        
        container.appendChild(row);
    });
}

// Agregar o editar menú
document.getElementById('menuForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const name = document.getElementById('name').value.trim();
    const link = document.getElementById('link').value.trim();
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();

    // Validaciones
    if (!name || !link || !title || !description) {
        alert('Por favor completa todos los campos');
        return;
    }

    if (!link.startsWith('/')) {
        alert('El enlace debe comenzar con /');
        return;
    }

    // Verificar nombre único
    const existingItem = menuData.find(item => 
        item.name.toLowerCase() === name.toLowerCase() && item.id !== parseInt(id)
    );
    
    if (existingItem) {
        alert('Ya existe un menú con ese nombre');
        return;
    }

    const menuItem = {
        id: id ? parseInt(id) : nextId++,
        name,
        link,
        content: {
            title,
            description
        }
    };

    if (id) {
        // Editar menú existente
        const index = menuData.findIndex(item => item.id == id);
        if (index !== -1) {
            // Mantener las secciones existentes si las hay
            if (menuData[index].content.sections) {
                menuItem.content.sections = menuData[index].content.sections;
            }
            menuData[index] = menuItem;
        }
    } else {
        // Agregar nuevo menú
        menuData.push(menuItem);
    }

    saveMenuData();
    renderMenu();
    renderMenuList();
    resetForm();
    
    alert('Menú guardado correctamente');
});

// Editar menú
function editMenuItem(id) {
    const item = menuData.find(item => item.id === id);
    if (item) {
        document.getElementById('editId').value = item.id;
        document.getElementById('name').value = item.name;
        document.getElementById('link').value = item.link;
        document.getElementById('title').value = item.content.title;
        document.getElementById('description').value = item.content.description;
        
        // Mostrar el panel si está oculto
        document.getElementById('adminForm').classList.add('show');
        
        // Desplazarse al formulario
        document.getElementById('menuForm').scrollIntoView({ behavior: 'smooth' });
    }
}

// Eliminar menú
function deleteMenuItem(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este menú?')) {
        menuData = menuData.filter(item => item.id !== id);
        saveMenuData();
        renderMenu();
        renderMenuList();
        resetForm();
        
        // Si eliminamos el menú activo, mostrar el primero
        if (menuData.length > 0) {
            const firstMenuItem = document.querySelector('.menu-link');
            if (firstMenuItem) {
                firstMenuItem.classList.add('active');
            }
            handleMenuClick(menuData[0]);
        } else {
            document.getElementById('content-display').innerHTML = `
                <div class="welcome-section">
                    <h1>No hay menús disponibles</h1>
                    <p>Agrega nuevos menús usando el panel de administración.</p>
                </div>
            `;
        }
        
        alert('Menú eliminado correctamente');
    }
}

// Guardar datos en localStorage
function saveMenuData() {
    const dataToSave = {
        menu: menuData,
        lastUpdate: new Date().toISOString()
    };
    localStorage.setItem('menuData', JSON.stringify(dataToSave));
}

// Resetear formulario
function resetForm() {
    document.getElementById('menuForm').reset();
    document.getElementById('editId').value = '';
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    loadMenuData();
});