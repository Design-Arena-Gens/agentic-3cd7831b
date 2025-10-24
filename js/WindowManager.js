class WindowManager {
    constructor() {
        this.windows = [];
        this.zIndexCounter = 1000;
        this.activeWindow = null;
    }

    createWindow(app, title, content, width = 600, height = 500) {
        const windowId = `window-${Date.now()}-${Math.random()}`;

        const windowEl = document.createElement('div');
        windowEl.className = 'window';
        windowEl.id = windowId;
        windowEl.style.width = width + 'px';
        windowEl.style.height = height + 'px';
        windowEl.style.left = (window.innerWidth / 2 - width / 2 + this.windows.length * 30) + 'px';
        windowEl.style.top = (window.innerHeight / 2 - height / 2 + this.windows.length * 30 - 60) + 'px';
        windowEl.style.zIndex = this.zIndexCounter++;

        windowEl.innerHTML = `
            <div class="window-titlebar">
                <div class="window-controls">
                    <div class="window-control close"></div>
                    <div class="window-control minimize"></div>
                    <div class="window-control maximize"></div>
                </div>
                <div class="window-title">${title}</div>
            </div>
            <div class="window-content">${content}</div>
            <div class="window-resize-handle resize-top"></div>
            <div class="window-resize-handle resize-bottom"></div>
            <div class="window-resize-handle resize-left"></div>
            <div class="window-resize-handle resize-right"></div>
            <div class="window-resize-handle resize-topleft"></div>
            <div class="window-resize-handle resize-topright"></div>
            <div class="window-resize-handle resize-bottomleft"></div>
            <div class="window-resize-handle resize-bottomright"></div>
        `;

        document.getElementById('windows-container').appendChild(windowEl);

        const windowData = {
            id: windowId,
            app: app,
            element: windowEl,
            isMaximized: false,
            prevBounds: null
        };

        this.windows.push(windowData);
        this.setupWindowEvents(windowData);
        this.focusWindow(windowData);

        return windowData;
    }

    setupWindowEvents(windowData) {
        const windowEl = windowData.element;
        const titlebar = windowEl.querySelector('.window-titlebar');
        const closeBtn = windowEl.querySelector('.window-control.close');
        const minimizeBtn = windowEl.querySelector('.window-control.minimize');
        const maximizeBtn = windowEl.querySelector('.window-control.maximize');

        // Close window
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeWindow(windowData);
        });

        // Minimize window (hide)
        minimizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            windowEl.style.display = 'none';
            document.querySelector(`[data-app="${windowData.app}"]`)?.classList.remove('active');
        });

        // Maximize/restore window
        maximizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMaximize(windowData);
        });

        // Focus on click
        windowEl.addEventListener('mousedown', () => {
            this.focusWindow(windowData);
        });

        // Dragging
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        titlebar.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-control')) return;
            if (windowData.isMaximized) return;

            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = windowEl.offsetLeft;
            startTop = windowEl.offsetTop;

            windowEl.style.transition = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;

            windowEl.style.left = (startLeft + deltaX) + 'px';
            windowEl.style.top = Math.max(0, startTop + deltaY) + 'px';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            windowEl.style.transition = '';
        });

        // Resizing
        this.setupResizeHandles(windowData);
    }

    setupResizeHandles(windowData) {
        const windowEl = windowData.element;
        const handles = windowEl.querySelectorAll('.window-resize-handle');

        handles.forEach(handle => {
            let isResizing = false;
            let startX, startY, startWidth, startHeight, startLeft, startTop;

            handle.addEventListener('mousedown', (e) => {
                if (windowData.isMaximized) return;

                e.stopPropagation();
                isResizing = true;
                startX = e.clientX;
                startY = e.clientY;
                startWidth = windowEl.offsetWidth;
                startHeight = windowEl.offsetHeight;
                startLeft = windowEl.offsetLeft;
                startTop = windowEl.offsetTop;

                windowEl.style.transition = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (!isResizing) return;

                const deltaX = e.clientX - startX;
                const deltaY = e.clientY - startY;

                if (handle.classList.contains('resize-right')) {
                    windowEl.style.width = Math.max(400, startWidth + deltaX) + 'px';
                } else if (handle.classList.contains('resize-left')) {
                    const newWidth = Math.max(400, startWidth - deltaX);
                    windowEl.style.width = newWidth + 'px';
                    windowEl.style.left = (startLeft + startWidth - newWidth) + 'px';
                } else if (handle.classList.contains('resize-bottom')) {
                    windowEl.style.height = Math.max(300, startHeight + deltaY) + 'px';
                } else if (handle.classList.contains('resize-top')) {
                    const newHeight = Math.max(300, startHeight - deltaY);
                    windowEl.style.height = newHeight + 'px';
                    windowEl.style.top = Math.max(0, startTop + startHeight - newHeight) + 'px';
                } else if (handle.classList.contains('resize-bottomright')) {
                    windowEl.style.width = Math.max(400, startWidth + deltaX) + 'px';
                    windowEl.style.height = Math.max(300, startHeight + deltaY) + 'px';
                } else if (handle.classList.contains('resize-bottomleft')) {
                    const newWidth = Math.max(400, startWidth - deltaX);
                    windowEl.style.width = newWidth + 'px';
                    windowEl.style.left = (startLeft + startWidth - newWidth) + 'px';
                    windowEl.style.height = Math.max(300, startHeight + deltaY) + 'px';
                } else if (handle.classList.contains('resize-topright')) {
                    windowEl.style.width = Math.max(400, startWidth + deltaX) + 'px';
                    const newHeight = Math.max(300, startHeight - deltaY);
                    windowEl.style.height = newHeight + 'px';
                    windowEl.style.top = Math.max(0, startTop + startHeight - newHeight) + 'px';
                } else if (handle.classList.contains('resize-topleft')) {
                    const newWidth = Math.max(400, startWidth - deltaX);
                    windowEl.style.width = newWidth + 'px';
                    windowEl.style.left = (startLeft + startWidth - newWidth) + 'px';
                    const newHeight = Math.max(300, startHeight - deltaY);
                    windowEl.style.height = newHeight + 'px';
                    windowEl.style.top = Math.max(0, startTop + startHeight - newHeight) + 'px';
                }
            });

            document.addEventListener('mouseup', () => {
                isResizing = false;
                windowEl.style.transition = '';
            });
        });
    }

    toggleMaximize(windowData) {
        const windowEl = windowData.element;

        if (!windowData.isMaximized) {
            windowData.prevBounds = {
                left: windowEl.style.left,
                top: windowEl.style.top,
                width: windowEl.style.width,
                height: windowEl.style.height
            };

            windowEl.style.left = '0';
            windowEl.style.top = '0';
            windowEl.style.width = '100%';
            windowEl.style.height = 'calc(100vh - 104px)';
            windowData.isMaximized = true;
        } else {
            windowEl.style.left = windowData.prevBounds.left;
            windowEl.style.top = windowData.prevBounds.top;
            windowEl.style.width = windowData.prevBounds.width;
            windowEl.style.height = windowData.prevBounds.height;
            windowData.isMaximized = false;
        }
    }

    focusWindow(windowData) {
        this.windows.forEach(w => {
            w.element.classList.remove('active');
            w.element.classList.add('inactive');
        });

        windowData.element.classList.add('active');
        windowData.element.classList.remove('inactive');
        windowData.element.style.zIndex = this.zIndexCounter++;
        this.activeWindow = windowData;
    }

    closeWindow(windowData) {
        windowData.element.remove();
        this.windows = this.windows.filter(w => w.id !== windowData.id);
        document.querySelector(`[data-app="${windowData.app}"]`)?.classList.remove('active');

        if (this.activeWindow === windowData) {
            this.activeWindow = null;
            if (this.windows.length > 0) {
                this.focusWindow(this.windows[this.windows.length - 1]);
            }
        }
    }

    getWindowByApp(app) {
        return this.windows.find(w => w.app === app);
    }
}

const windowManager = new WindowManager();
