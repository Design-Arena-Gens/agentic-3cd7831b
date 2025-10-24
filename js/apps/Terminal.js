class Terminal {
    constructor() {
        this.history = [];
        this.historyIndex = -1;
        this.currentPath = '~';
        this.commands = {
            help: () => 'Available commands: help, clear, ls, pwd, cd, date, echo, whoami',
            clear: () => {
                this.outputEl.innerHTML = '';
                return null;
            },
            ls: () => 'Documents  Downloads  Pictures  Music  Desktop  Applications',
            pwd: () => this.currentPath,
            cd: (args) => {
                if (args[0]) {
                    this.currentPath = args[0] === '..' ? '~' : `~/${args[0]}`;
                    return null;
                }
                this.currentPath = '~';
                return null;
            },
            date: () => new Date().toString(),
            echo: (args) => args.join(' '),
            whoami: () => 'user',
            uname: () => 'macOS WebOS 1.0.0',
            hostname: () => 'localhost'
        };
    }

    getHTML() {
        return `
            <div class="terminal-app" id="terminal-output">
                <div class="terminal-line">Last login: ${new Date().toDateString()} on ttys000</div>
                <div class="terminal-line">Welcome to macOS WebOS Terminal</div>
                <div class="terminal-line">Type 'help' for available commands</div>
                <div class="terminal-line">&nbsp;</div>
            </div>
        `;
    }

    init(windowEl) {
        this.outputEl = windowEl.querySelector('#terminal-output');
        this.addInputLine();

        windowEl.addEventListener('click', () => {
            this.inputEl?.focus();
        });
    }

    addInputLine() {
        const inputLine = document.createElement('div');
        inputLine.className = 'terminal-input-line';
        inputLine.innerHTML = `
            <span class="terminal-prompt">user@localhost:${this.currentPath}$</span>
            <input type="text" class="terminal-input" id="terminal-input" autocomplete="off" spellcheck="false">
        `;

        this.outputEl.appendChild(inputLine);
        this.inputEl = inputLine.querySelector('#terminal-input');
        this.inputEl.focus();

        this.inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.executeCommand(this.inputEl.value);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    this.inputEl.value = this.history[this.history.length - 1 - this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    this.inputEl.value = this.history[this.history.length - 1 - this.historyIndex];
                } else if (this.historyIndex === 0) {
                    this.historyIndex = -1;
                    this.inputEl.value = '';
                }
            }
        });
    }

    executeCommand(input) {
        const trimmed = input.trim();

        if (trimmed) {
            this.history.push(trimmed);
            this.historyIndex = -1;
        }

        // Convert input line to output
        const prompt = this.outputEl.querySelector('.terminal-prompt');
        const inputLine = this.outputEl.querySelector('.terminal-input-line');
        const outputLine = document.createElement('div');
        outputLine.className = 'terminal-line';
        outputLine.innerHTML = `<span class="terminal-prompt">${prompt.textContent}</span> ${trimmed}`;
        inputLine.replaceWith(outputLine);

        if (trimmed) {
            const parts = trimmed.split(' ');
            const cmd = parts[0];
            const args = parts.slice(1);

            if (this.commands[cmd]) {
                const result = this.commands[cmd](args);
                if (result !== null) {
                    const resultLine = document.createElement('div');
                    resultLine.className = 'terminal-line';
                    resultLine.textContent = result;
                    this.outputEl.appendChild(resultLine);
                }
            } else {
                const errorLine = document.createElement('div');
                errorLine.className = 'terminal-line';
                errorLine.textContent = `command not found: ${cmd}`;
                this.outputEl.appendChild(errorLine);
            }
        }

        this.addInputLine();
        this.outputEl.scrollTop = this.outputEl.scrollHeight;
    }

    open() {
        const existing = windowManager.getWindowByApp('terminal');
        if (existing) {
            existing.element.style.display = 'flex';
            windowManager.focusWindow(existing);
            return;
        }

        const win = windowManager.createWindow('terminal', 'Terminal', this.getHTML(), 700, 450);
        this.init(win.element);
    }
}

const terminal = new Terminal();
