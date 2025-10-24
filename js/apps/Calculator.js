class Calculator {
    constructor() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.shouldResetDisplay = false;
    }

    getHTML() {
        return `
            <div class="calculator-app">
                <div class="calculator-display" id="calc-display">0</div>
                <div class="calculator-buttons">
                    <button class="calc-button function" data-action="clear">AC</button>
                    <button class="calc-button function" data-action="sign">±</button>
                    <button class="calc-button function" data-action="percent">%</button>
                    <button class="calc-button operator" data-action="divide">÷</button>

                    <button class="calc-button" data-number="7">7</button>
                    <button class="calc-button" data-number="8">8</button>
                    <button class="calc-button" data-number="9">9</button>
                    <button class="calc-button operator" data-action="multiply">×</button>

                    <button class="calc-button" data-number="4">4</button>
                    <button class="calc-button" data-number="5">5</button>
                    <button class="calc-button" data-number="6">6</button>
                    <button class="calc-button operator" data-action="subtract">−</button>

                    <button class="calc-button" data-number="1">1</button>
                    <button class="calc-button" data-number="2">2</button>
                    <button class="calc-button" data-number="3">3</button>
                    <button class="calc-button operator" data-action="add">+</button>

                    <button class="calc-button zero" data-number="0">0</button>
                    <button class="calc-button" data-action="decimal">.</button>
                    <button class="calc-button operator" data-action="equals">=</button>
                </div>
            </div>
        `;
    }

    init(windowEl) {
        this.display = windowEl.querySelector('#calc-display');
        const buttons = windowEl.querySelectorAll('.calc-button');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                if (button.dataset.number !== undefined) {
                    this.inputNumber(button.dataset.number);
                } else if (button.dataset.action) {
                    this.handleAction(button.dataset.action);
                }
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (!windowManager.activeWindow || windowManager.activeWindow.app !== 'calculator') return;

            if (e.key >= '0' && e.key <= '9') {
                this.inputNumber(e.key);
            } else if (e.key === '.') {
                this.handleAction('decimal');
            } else if (e.key === '+') {
                this.handleAction('add');
            } else if (e.key === '-') {
                this.handleAction('subtract');
            } else if (e.key === '*') {
                this.handleAction('multiply');
            } else if (e.key === '/') {
                e.preventDefault();
                this.handleAction('divide');
            } else if (e.key === 'Enter' || e.key === '=') {
                this.handleAction('equals');
            } else if (e.key === 'Escape') {
                this.handleAction('clear');
            } else if (e.key === '%') {
                this.handleAction('percent');
            }
        });
    }

    inputNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        this.updateDisplay();
    }

    handleAction(action) {
        switch (action) {
            case 'clear':
                this.currentValue = '0';
                this.previousValue = null;
                this.operation = null;
                this.shouldResetDisplay = false;
                break;
            case 'sign':
                this.currentValue = String(-parseFloat(this.currentValue));
                break;
            case 'percent':
                this.currentValue = String(parseFloat(this.currentValue) / 100);
                break;
            case 'decimal':
                if (!this.currentValue.includes('.')) {
                    this.currentValue += '.';
                }
                break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                if (this.previousValue !== null && !this.shouldResetDisplay) {
                    this.calculate();
                }
                this.previousValue = this.currentValue;
                this.operation = action;
                this.shouldResetDisplay = true;
                break;
            case 'equals':
                this.calculate();
                this.operation = null;
                this.previousValue = null;
                this.shouldResetDisplay = true;
                break;
        }
        this.updateDisplay();
    }

    calculate() {
        if (this.previousValue === null || this.operation === null) return;

        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operation) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                result = prev / current;
                break;
        }

        this.currentValue = String(result);
    }

    updateDisplay() {
        const value = parseFloat(this.currentValue);
        this.display.textContent = this.currentValue.length > 12 ?
            value.toExponential(6) : this.currentValue;
    }

    open() {
        const existing = windowManager.getWindowByApp('calculator');
        if (existing) {
            existing.element.style.display = 'flex';
            windowManager.focusWindow(existing);
            return;
        }

        const win = windowManager.createWindow('calculator', 'Calculator', this.getHTML(), 320, 480);
        this.init(win.element);
    }
}

const calculator = new Calculator();
