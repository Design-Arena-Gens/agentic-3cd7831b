class TextEdit {
    constructor() {
        this.content = '';
    }

    getHTML() {
        return `
            <div class="textedit-app">
                <div class="textedit-toolbar">
                    <button class="textedit-button" data-action="bold"><strong>B</strong></button>
                    <button class="textedit-button" data-action="italic"><em>I</em></button>
                    <button class="textedit-button" data-action="underline"><u>U</u></button>
                    <button class="textedit-button" data-action="clear">Clear</button>
                </div>
                <div class="textedit-editor" contenteditable="true" id="textedit-content">
                    Start typing...
                </div>
            </div>
        `;
    }

    init(windowEl) {
        this.editor = windowEl.querySelector('#textedit-content');
        const buttons = windowEl.querySelectorAll('.textedit-button');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                this.handleAction(button.dataset.action);
            });
        });

        // Auto-save content
        this.editor.addEventListener('input', () => {
            this.content = this.editor.innerHTML;
            localStorage.setItem('textedit-content', this.content);
        });

        // Load saved content
        const saved = localStorage.getItem('textedit-content');
        if (saved) {
            this.editor.innerHTML = saved;
            this.content = saved;
        }

        // Keyboard shortcuts
        this.editor.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey)) {
                if (e.key === 'b') {
                    e.preventDefault();
                    this.handleAction('bold');
                } else if (e.key === 'i') {
                    e.preventDefault();
                    this.handleAction('italic');
                } else if (e.key === 'u') {
                    e.preventDefault();
                    this.handleAction('underline');
                }
            }
        });
    }

    handleAction(action) {
        switch (action) {
            case 'bold':
                document.execCommand('bold', false, null);
                break;
            case 'italic':
                document.execCommand('italic', false, null);
                break;
            case 'underline':
                document.execCommand('underline', false, null);
                break;
            case 'clear':
                if (confirm('Clear all text?')) {
                    this.editor.innerHTML = '';
                    this.content = '';
                    localStorage.removeItem('textedit-content');
                }
                break;
        }
        this.editor.focus();
    }

    open() {
        const existing = windowManager.getWindowByApp('textedit');
        if (existing) {
            existing.element.style.display = 'flex';
            windowManager.focusWindow(existing);
            return;
        }

        const win = windowManager.createWindow('textedit', 'TextEdit', this.getHTML(), 600, 500);
        this.init(win.element);
    }
}

const textEdit = new TextEdit();
