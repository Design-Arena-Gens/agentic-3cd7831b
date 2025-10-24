class Finder {
    constructor() {
        this.currentPath = '/';
        this.fileSystem = {
            '/': {
                type: 'directory',
                children: {
                    'Documents': { type: 'directory', children: {
                        'readme.txt': { type: 'file', icon: '📄' },
                        'notes.txt': { type: 'file', icon: '📄' }
                    }},
                    'Downloads': { type: 'directory', children: {
                        'image.png': { type: 'file', icon: '🖼️' },
                        'archive.zip': { type: 'file', icon: '📦' }
                    }},
                    'Pictures': { type: 'directory', children: {
                        'photo1.jpg': { type: 'file', icon: '🖼️' },
                        'photo2.jpg': { type: 'file', icon: '🖼️' }
                    }},
                    'Music': { type: 'directory', children: {
                        'song.mp3': { type: 'file', icon: '🎵' }
                    }},
                    'Desktop': { type: 'directory', children: {} },
                    'Applications': { type: 'directory', children: {
                        'Calculator.app': { type: 'file', icon: '🔢' },
                        'TextEdit.app': { type: 'file', icon: '📝' },
                        'Terminal.app': { type: 'file', icon: '⌨️' }
                    }}
                }
            }
        };
        this.selectedFile = null;
    }

    getHTML() {
        return `
            <div class="finder-app">
                <div class="finder-sidebar">
                    <div class="finder-section">
                        <div class="finder-section-title">Favorites</div>
                        <div class="finder-item" data-path="/">All Files</div>
                        <div class="finder-item" data-path="/Documents">Documents</div>
                        <div class="finder-item" data-path="/Downloads">Downloads</div>
                        <div class="finder-item" data-path="/Desktop">Desktop</div>
                    </div>
                    <div class="finder-section">
                        <div class="finder-section-title">Locations</div>
                        <div class="finder-item" data-path="/Applications">Applications</div>
                        <div class="finder-item" data-path="/Pictures">Pictures</div>
                        <div class="finder-item" data-path="/Music">Music</div>
                    </div>
                </div>
                <div class="finder-content">
                    <div class="finder-path" id="finder-path"></div>
                    <div class="finder-files" id="finder-files"></div>
                </div>
            </div>
        `;
    }

    init(windowEl) {
        this.pathEl = windowEl.querySelector('#finder-path');
        this.filesEl = windowEl.querySelector('#finder-files');

        const sidebarItems = windowEl.querySelectorAll('.finder-item');
        sidebarItems.forEach(item => {
            item.addEventListener('click', () => {
                sidebarItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                this.navigateTo(item.dataset.path);
            });
        });

        // Set default active
        sidebarItems[0].classList.add('active');
        this.renderFiles();
    }

    navigateTo(path) {
        this.currentPath = path;
        this.selectedFile = null;
        this.renderFiles();
    }

    getDirectoryContents(path) {
        const parts = path.split('/').filter(p => p);
        let current = this.fileSystem['/'];

        for (const part of parts) {
            if (current.children && current.children[part]) {
                current = current.children[part];
            } else {
                return null;
            }
        }

        return current.type === 'directory' ? current.children : null;
    }

    renderFiles() {
        this.pathEl.textContent = this.currentPath;
        this.filesEl.innerHTML = '';

        const contents = this.getDirectoryContents(this.currentPath);
        if (!contents) return;

        Object.keys(contents).forEach(name => {
            const item = contents[name];
            const fileEl = document.createElement('div');
            fileEl.className = 'finder-file';

            const icon = item.type === 'directory' ? '📁' : (item.icon || '📄');

            fileEl.innerHTML = `
                <div class="finder-file-icon">${icon}</div>
                <div class="finder-file-name">${name}</div>
            `;

            fileEl.addEventListener('click', () => {
                const allFiles = this.filesEl.querySelectorAll('.finder-file');
                allFiles.forEach(f => f.classList.remove('selected'));
                fileEl.classList.add('selected');
                this.selectedFile = name;
            });

            fileEl.addEventListener('dblclick', () => {
                if (item.type === 'directory') {
                    this.navigateTo(this.currentPath + (this.currentPath.endsWith('/') ? '' : '/') + name);
                }
            });

            this.filesEl.appendChild(fileEl);
        });
    }

    open() {
        const existing = windowManager.getWindowByApp('finder');
        if (existing) {
            existing.element.style.display = 'flex';
            windowManager.focusWindow(existing);
            return;
        }

        const win = windowManager.createWindow('finder', 'Finder', this.getHTML(), 800, 550);
        this.init(win.element);
    }
}

const finder = new Finder();
