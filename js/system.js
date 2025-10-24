// System initialization
document.addEventListener('DOMContentLoaded', () => {
    // Update menu bar time
    function updateTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        const dateStr = now.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
        document.getElementById('menu-time').textContent = `${dateStr} ${timeStr}`;
    }

    updateTime();
    setInterval(updateTime, 1000);

    // Dock item click handlers
    const dockItems = document.querySelectorAll('.dock-item');
    dockItems.forEach(item => {
        item.addEventListener('click', () => {
            const app = item.dataset.app;

            if (app === 'trash') {
                return;
            }

            // Toggle active state
            item.classList.add('active');

            // Open corresponding app
            switch (app) {
                case 'finder':
                    finder.open();
                    break;
                case 'calculator':
                    calculator.open();
                    break;
                case 'textedit':
                    textEdit.open();
                    break;
                case 'terminal':
                    terminal.open();
                    break;
            }
        });
    });

    // Menu bar click handlers
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const text = item.textContent.trim();

            if (text === 'File') {
                // Could implement file menu
            } else if (text === 'Edit') {
                // Could implement edit menu
            }
        });
    });

    // Initialize desktop - open Finder by default
    setTimeout(() => {
        finder.open();
    }, 500);

    // Prevent default drag behaviors
    document.addEventListener('dragstart', (e) => {
        if (!e.target.closest('.window-titlebar')) {
            e.preventDefault();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Command/Ctrl + Q to close window
        if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
            e.preventDefault();
            if (windowManager.activeWindow) {
                windowManager.closeWindow(windowManager.activeWindow);
            }
        }

        // Command/Ctrl + W to close window
        if ((e.metaKey || e.ctrlKey) && e.key === 'w') {
            e.preventDefault();
            if (windowManager.activeWindow) {
                windowManager.closeWindow(windowManager.activeWindow);
            }
        }

        // Command/Ctrl + M to minimize window
        if ((e.metaKey || e.ctrlKey) && e.key === 'm') {
            e.preventDefault();
            if (windowManager.activeWindow) {
                windowManager.activeWindow.element.style.display = 'none';
                document.querySelector(`[data-app="${windowManager.activeWindow.app}"]`)?.classList.remove('active');
            }
        }
    });

    // Right-click context menu prevention (for demo purposes)
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});
