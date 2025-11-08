// Window management
let windowCount = 1;
let activeWindow = null;
let zIndexCounter = 100;

// Initialize clock
function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? '0' + minutes : minutes;

    document.getElementById('clock').textContent = `${displayHours}:${displayMinutes} ${ampm}`;
}

updateClock();
setInterval(updateClock, 1000);

// Window dragging functionality
function makeDraggable(windowElement) {
    const header = windowElement.querySelector('.window-header');
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;

    header.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        if (e.target.closest('.window-controls')) return;

        initialX = e.clientX - windowElement.offsetLeft;
        initialY = e.clientY - windowElement.offsetTop;
        isDragging = true;
        setActiveWindow(windowElement);
    }

    function drag(e) {
        if (!isDragging) return;

        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;

        // Boundary checking
        const desktop = document.querySelector('.desktop');
        const maxX = desktop.offsetWidth - windowElement.offsetWidth;
        const maxY = desktop.offsetHeight - windowElement.offsetHeight - 48;

        currentX = Math.max(0, Math.min(currentX, maxX));
        currentY = Math.max(0, Math.min(currentY, maxY));

        windowElement.style.left = currentX + 'px';
        windowElement.style.top = currentY + 'px';
    }

    function dragEnd() {
        isDragging = false;
    }
}

// Set active window
function setActiveWindow(windowElement) {
    document.querySelectorAll('.window').forEach(w => {
        w.classList.remove('active');
    });

    document.querySelectorAll('.taskbar-item').forEach(t => {
        t.classList.remove('active');
    });

    windowElement.classList.add('active');
    windowElement.style.zIndex = ++zIndexCounter;
    activeWindow = windowElement;

    const taskbarItem = document.querySelector(`[data-window-id="${windowElement.id}"]`);
    if (taskbarItem) {
        taskbarItem.classList.add('active');
    }
}

// Window controls
function setupWindowControls(windowElement) {
    const minimizeBtn = windowElement.querySelector('.minimize-btn');
    const maximizeBtn = windowElement.querySelector('.maximize-btn');
    const closeBtn = windowElement.querySelector('.close-btn');

    minimizeBtn.addEventListener('click', () => {
        windowElement.classList.add('minimized');
    });

    maximizeBtn.addEventListener('click', () => {
        windowElement.classList.toggle('maximized');
    });

    closeBtn.addEventListener('click', () => {
        windowElement.remove();
        const taskbarItem = document.querySelector(`[data-window-id="${windowElement.id}"]`);
        if (taskbarItem) {
            taskbarItem.remove();
        }
    });
}

// Create new window
function createWindow(title = 'New Window', content = 'This is a new window.') {
    windowCount++;
    const windowId = `window${windowCount}`;

    const newWindow = document.createElement('div');
    newWindow.className = 'window active';
    newWindow.id = windowId;

    // Random position
    const randomX = Math.random() * (window.innerWidth - 500);
    const randomY = Math.random() * (window.innerHeight - 400);

    newWindow.style.left = randomX + 'px';
    newWindow.style.top = randomY + 'px';
    newWindow.style.width = '450px';
    newWindow.style.height = '350px';

    newWindow.innerHTML = `
        <div class="window-header">
            <div class="window-title">${title}</div>
            <div class="window-controls">
                <button class="minimize-btn">_</button>
                <button class="maximize-btn">□</button>
                <button class="close-btn">×</button>
            </div>
        </div>
        <div class="window-content">
            <h2>${title}</h2>
            <p>${content}</p>
            <p>Window ID: ${windowId}</p>
            <button class="create-window-btn">Create Another Window</button>
        </div>
    `;

    document.querySelector('.desktop').appendChild(newWindow);

    // Add taskbar item
    const taskbarItems = document.querySelector('.taskbar-items');
    const taskbarItem = document.createElement('div');
    taskbarItem.className = 'taskbar-item active';
    taskbarItem.setAttribute('data-window-id', windowId);
    taskbarItem.textContent = title;
    taskbarItem.addEventListener('click', () => {
        if (newWindow.classList.contains('minimized')) {
            newWindow.classList.remove('minimized');
        }
        setActiveWindow(newWindow);
    });
    taskbarItems.appendChild(taskbarItem);

    makeDraggable(newWindow);
    setupWindowControls(newWindow);
    setActiveWindow(newWindow);

    // Setup create button
    const createBtn = newWindow.querySelector('.create-window-btn');
    createBtn.addEventListener('click', () => {
        createWindow(`Window ${windowCount + 1}`, 'This window was created dynamically!');
    });
}

// Initialize first window
const firstWindow = document.getElementById('window1');
firstWindow.style.left = '100px';
firstWindow.style.top = '50px';
firstWindow.style.width = '500px';
firstWindow.style.height = '400px';

makeDraggable(firstWindow);
setupWindowControls(firstWindow);
setActiveWindow(firstWindow);

// Add taskbar item for first window
const taskbarItems = document.querySelector('.taskbar-items');
const taskbarItem = document.createElement('div');
taskbarItem.className = 'taskbar-item active';
taskbarItem.setAttribute('data-window-id', 'window1');
taskbarItem.textContent = 'Welcome to Window';
taskbarItem.addEventListener('click', () => {
    if (firstWindow.classList.contains('minimized')) {
        firstWindow.classList.remove('minimized');
    }
    setActiveWindow(firstWindow);
});
taskbarItems.appendChild(taskbarItem);

// Setup create button in first window
document.querySelector('.create-window-btn').addEventListener('click', () => {
    createWindow(`Window ${windowCount + 1}`, 'This window was created dynamically!');
});

// Click on desktop to deselect windows
document.querySelector('.desktop').addEventListener('click', (e) => {
    if (e.target.classList.contains('desktop')) {
        document.querySelectorAll('.window').forEach(w => {
            w.classList.remove('active');
        });
        document.querySelectorAll('.taskbar-item').forEach(t => {
            t.classList.remove('active');
        });
    }
});
