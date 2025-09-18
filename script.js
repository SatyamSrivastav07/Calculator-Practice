class NeumorphicCalculator {
    constructor() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.isDarkTheme = true; // Start with dark theme to match images
        
        this.display = document.getElementById('display');
        this.themeToggle = document.getElementById('themeToggle');
        this.toggleSwitch = document.getElementById('toggleSwitch');
        
        this.initializeTheme();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeTheme() {
        // Apply initial theme
        this.applyTheme();
        
        // Theme toggle event
        this.themeToggle.addEventListener('click', () => {
            this.isDarkTheme = !this.isDarkTheme;
            this.applyTheme();
        });
    }
    
    applyTheme() {
        const body = document.body;
        const calculator = document.querySelector('.calculator');
        const display = this.display;
        const buttons = document.querySelectorAll('.btn');
        const themeToggle = this.themeToggle;
        const toggleSwitch = this.toggleSwitch;
        
        // Remove all theme classes
        body.className = '';
        calculator.className = 'calculator';
        display.className = 'display';
        themeToggle.className = 'theme-toggle';
        toggleSwitch.className = 'toggle-switch';
        
        // Apply new theme classes
        if (this.isDarkTheme) {
            body.classList.add('dark');
            calculator.classList.add('dark');
            display.classList.add('dark');
            themeToggle.classList.add('dark');
            toggleSwitch.classList.add('dark');
            
            buttons.forEach(btn => {
                btn.className = btn.className.replace(/\b(light|dark)\b/g, '');
                btn.classList.add('dark');
            });
        } else {
            body.classList.add('light');
            calculator.classList.add('light');
            display.classList.add('light');
            themeToggle.classList.add('light');
            toggleSwitch.classList.add('light');
            
            buttons.forEach(btn => {
                btn.className = btn.className.replace(/\b(light|dark)\b/g, '');
                btn.classList.add('light');
            });
        }
        
        // Store theme preference
        localStorage.setItem('calculator-theme', this.isDarkTheme ? 'dark' : 'light');
    }
    
    bindEvents() {
        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Button press animations
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mousedown', () => this.animateButtonPress(btn));
            btn.addEventListener('mouseup', () => this.removeButtonPress(btn));
            btn.addEventListener('mouseleave', () => this.removeButtonPress(btn));
        });
        
        // Load saved theme
        const savedTheme = localStorage.getItem('calculator-theme');
        if (savedTheme) {
            this.isDarkTheme = savedTheme === 'dark';
            this.applyTheme();
        }
    }
    
    animateButtonPress(button) {
        button.classList.add('pressed');
        
        // Add visual feedback for number buttons
        if (button.classList.contains('number')) {
            setTimeout(() => {
                button.classList.remove('pressed');
            }, 150);
        }
    }
    
    removeButtonPress(button) {
        setTimeout(() => {
            button.classList.remove('pressed');
        }, 100);
    }
    
    handleKeyPress(event) {
        const key = event.key;
        
        // Prevent default for calculator keys
        if ('0123456789+-*/.=Enter'.includes(key) || key === 'Backspace' || key === 'Escape') {
            event.preventDefault();
        }
        
        if ('0123456789'.includes(key)) {
            this.inputNumber(key);
            this.highlightButton(key);
        } else if (['+', '-', '*', '/'].includes(key)) {
            this.setOperator(key);
            this.highlightOperatorButton(key);
        } else if (key === '.') {
            this.inputDecimal();
            this.highlightButton('.');
        } else if (key === '=' || key === 'Enter') {
            this.calculate();
            this.highlightButton('=');
        } else if (key === 'Backspace') {
            this.backspace();
        } else if (key === 'Escape') {
            this.clearAll();
            this.highlightButton('C');
        } else if (key === '%') {
            this.percentage();
            this.highlightButton('%');
        }
    }
    
    highlightButton(value) {
        const button = Array.from(document.querySelectorAll('.btn'))
            .find(btn => btn.textContent === value);
        if (button) {
            this.animateButtonPress(button);
        }
    }
    
    highlightOperatorButton(op) {
        const opMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        const button = Array.from(document.querySelectorAll('.btn'))
            .find(btn => btn.textContent === opMap[op]);
        if (button) {
            this.animateButtonPress(button);
        }
    }
    
    updateDisplay() {
        this.display.value = this.formatNumber(this.currentValue);
    }
    
    formatNumber(num) {
        if (num.length > 12) {
            return parseFloat(num).toExponential(6);
        }
        
        const parts = num.toString().split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }
    
    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentValue = num;
            this.waitingForOperand = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
        this.updateDisplay();
    }
    
    inputDecimal() {
        if (this.waitingForOperand) {
            this.currentValue = '0.';
            this.waitingForOperand = false;
        } else if (this.currentValue.indexOf('.') === -1) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }
    
    setOperator(nextOperator) {
        const inputValue = parseFloat(this.currentValue);
        
        if (this.previousValue === '') {
            this.previousValue = this.currentValue;
        } else if (this.operator) {
            const currentValue = parseFloat(this.previousValue);
            const result = this.performCalculation(currentValue, inputValue, this.operator);
            
            if (result === null) return;
            
            this.currentValue = String(result);
            this.previousValue = String(result);
            this.updateDisplay();
        }
        
        this.waitingForOperand = true;
        this.operator = nextOperator;
    }
    
    calculate() {
        const inputValue = parseFloat(this.currentValue);
        
        if (this.previousValue !== '' && this.operator && !this.waitingForOperand) {
            const currentValue = parseFloat(this.previousValue);
            const result = this.performCalculation(currentValue, inputValue, this.operator);
            
            if (result === null) return;
            
            this.currentValue = String(result);
            this.previousValue = '';
            this.operator = null;
            this.waitingForOperand = true;
            this.updateDisplay();
        }
    }
    
    performCalculation(firstOperand, secondOperand, operator) {
        let result;
        
        switch (operator) {
            case '+':
                result = firstOperand + secondOperand;
                break;
            case '-':
                result = firstOperand - secondOperand;
                break;
            case '*':
                result = firstOperand * secondOperand;
                break;
            case '/':
                if (secondOperand === 0) {
                    this.showError('Error');
                    return null;
                }
                result = firstOperand / secondOperand;
                break;
            default:
                return null;
        }
        
        // Handle precision issues
        result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
        
        if (!isFinite(result)) {
            this.showError('Error');
            return null;
        }
        
        return result;
    }
    
    clearAll() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.display.classList.remove('error');
        this.updateDisplay();
    }
    
    toggleSign() {
        if (this.currentValue !== '0') {
            this.currentValue = this.currentValue.startsWith('-') 
                ? this.currentValue.slice(1) 
                : '-' + this.currentValue;
            this.updateDisplay();
        }
    }
    
    percentage() {
        const value = parseFloat(this.currentValue);
        this.currentValue = String(value / 100);
        this.updateDisplay();
    }
    
    backspace() {
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }
    
    showError(message) {
        this.display.value = message;
        this.display.classList.add('error');
        
        setTimeout(() => {
            this.clearAll();
        }, 2000);
    }
}

// Global functions for HTML onclick handlers
let calculator;

function inputNumber(num) {
    calculator.inputNumber(num);
}

function inputDecimal() {
    calculator.inputDecimal();
}

function setOperator(op) {
    calculator.setOperator(op);
}

function calculate() {
    calculator.calculate();
}

function clearAll() {
    calculator.clearAll();
}

function toggleSign() {
    calculator.toggleSign();
}

function percentage() {
    calculator.percentage();
}

// Initialize calculator when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    calculator = new NeumorphicCalculator();
});

// Prevent context menu and text selection
document.addEventListener('DOMContentLoaded', () => {
    const calculator = document.querySelector('.calculator');
    
    calculator.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
    
    calculator.addEventListener('selectstart', (e) => {
        e.preventDefault();
    });
});

// Touch support for mobile
if ('ontouchstart' in window) {
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                calculator.animateButtonPress(btn);
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                calculator.removeButtonPress(btn);
            });
        });
    });
}