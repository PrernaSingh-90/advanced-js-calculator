 /** 
     * STRUCTURE & STATE MANAGEMENT 
     * We use a single 'calculator' object to manage state.
 */

 const calculator = {
     currentOperand: '0',
     previousOperand: '',
     operation: undefined,
     history: '',
     shouldResetScreen: false, // flag: true after pressing '='
     isError: false,
 };

//  DOM SELECTION
const prevDisplay = document.querySelector('[data-previous-operand]');
const currDisplay = document.querySelector('[data-current-operand]');
const buttons = document.querySelectorAll('button');

// 1. CORE FUNCTIONS
//  Handle Numbers & Decimals
 function appendNumber(number) {
    if(calculator.isError) return;

     // Reset screen if we just finished a calculation
    if(calculator.shouldResetScreen) {
        calculator.currentOperand = '';
        calculator.shouldResetScreen = false;
        calculator.history = '';
    }

    // Rule: Only one decimal allowed
    if(number === '.' && calculator.currentOperand.includes('.')) return;

    // Rule: Prevent multiple leading zeros (e.g. 0005)
    if(number === '0' && calculator.currentOperand === '0') return;

    // Rule: Handle decimal at start ( .5 -> 0.5 )
    if(number === '.' && calculator.currentOperand === '') {
        calculator.currentOperand = '0.';
        return;
    }

    // Rule: If currently just '0', replace it (unless input is .)
    if(calculator.currentOperand === '0' && number !== '.') {
        calculator.currentOperand = number.toString();
        return;
    }

    calculator.currentOperand = calculator.currentOperand.toString() + number.toString();
 }

 // Handle Operators (+, -, *, /)
 function chooseOperation(operation) {
    if(calculator.isError) return;
    calculator.history = '';

    if(calculator.currentOperand === '') {
        // Rule: Allow changing operator if user clicked wrong one
        if(calculator.previousOperand !== '') {
            calculator.operation = operation;
        }
        return;
    }

    // if we already have a previous value compute first (chaning logic)
    if(calculator.previousOperand !== '') {
        compute();
    }

    calculator.operation = operation;
    calculator.previousOperand = calculator.currentOperand;
    calculator.currentOperand = '';
 }

//  // 🔵 Compute Result (NO eval)
function compute() {
    let computation;
    const prev = parseFloat(calculator.previousOperand);
    const current = parseFloat(calculator.currentOperand);

    if(isNaN(prev) || isNaN(current)) return;

    switch (calculator.operation) {
        case '+':
            computation = prev + current;
            break;
        case '−': // Uses specialized minus char from HTML
        case '-':
            computation = prev - current;  
            break;
        case '×':
        case '*':
            computation = prev * current;
            break;
        case '÷':
        case '/': 
            // Error Handling: Division by Zero
            if(current === 0) {
                calculator.currentOperand = "Error";
                calculator.previousOperand = '';
                calculator.operation = undefined;
                calculator.isError = true;
                calculator.history = '';
                return;
            }  
            computation = prev / current;
            break;
        default:
            return;
    }

    // Fix Javascript Floating Point issues (e.g. 0.1 + 0.2)
    computation = Math.round(computation * 100000000) / 100000000;

    calculator.currentOperand = computation;
    calculator.operation = undefined;
    calculator.previousOperand = '';
}

// Clear (c) - Backspace
function deleteLast() {
    if(calculator.isError) return; 
    if(calculator.shouldResetScreen) return;

    calculator.currentOperand = calculator.currentOperand.toString().slice(0, -1);
    if(calculator.currentOperand === '') calculator.currentOperand = '0';
}

// All Clear (AC) - Reset Everything
function resetAll() {
    calculator.currentOperand = '0';
    calculator.previousOperand = '';
    calculator.operation = undefined;
    calculator.history = '';
    calculator.shouldResetScreen = false;
    calculator.isError = false;
}

//  --- 2. DISPLAY UPDATES ---

// Helper: Add commas to large numbers (e.g. 1,000)
function getDisplayNumber(number) {
    if(number === "Error") return number;

    const stringNumber = number.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];

    let integerDisplay;
    if(isNaN(integerDigits)) {
        integerDisplay = '';
    } else {
        integerDisplay = integerDigits.toLocaleString('en', {maximumFractionDigits: 0});
    }
    if(decimalDigits != null) {
        return `${integerDisplay}.${decimalDigits}`;
    } else {
        return integerDisplay;
    }
}

function updateDisplay() {
    currDisplay.innerText = getDisplayNumber(calculator.currentOperand);

    if(calculator.operation != null) {
        prevDisplay.innerText = `${getDisplayNumber(calculator.previousOperand)}${calculator.operation}`;
    } else if (calculator.history !== '') {
        prevDisplay.innerText = calculator.history;
    } else {
        prevDisplay.innerText = '';
    }
}

// --- 3. EVENT LISTENERS ---
// A. Click Events
buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Animation class trigger
        triggerAnimation(button);

        // Logic routing
        if(button.hasAttribute('data-number')) {
            appendNumber(button.innerText);
            updateDisplay();
        } else if (button.hasAttribute('data-operation')) {
            chooseOperation(button.innerText);
            updateDisplay();
        } else if (button.getAttribute('data-action') === 'all-clear') {
            resetAll();
            updateDisplay();
        } else if (button.getAttribute('data-action') === 'delete') {
            deleteLast();
            updateDisplay();
        } else if (button.getAttribute('data-action') === 'calculate') {
            if (calculator.operation && calculator.currentOperand !== '') {
                const prev = getDisplayNumber(calculator.previousOperand);
                const op = calculator.operation;
                const curr = getDisplayNumber(calculator.currentOperand);
                calculator.history = `${prev} ${op} ${curr} =`;
            }
            compute();
            calculator.shouldResetScreen = true;
            updateDisplay();
        }
    });
});

// B. Keyboard Support
document.addEventListener('keydown', (e) => {
    let key = e.key;

    // Visual Feedback (Find button and add active class)
    highlightButton(key);
    
    if((key >= 0 && key <= 9) || key === '.') {
        appendNumber(key);
    }
     else if (key === '+' || key === '-' || key === '*' || key === '/') {
        // Normalize operations
        if(key === '/') key = '÷';
        if(key === '*') key = '×';
        chooseOperation(key);
     }
      else if (key === 'Enter' || key === '=') {
        e.preventDefault();

        if(calculator.operation && calculator.currentOperand !== '') {
            const prev = getDisplayNumber(calculator.previousOperand);
            const op = calculator.operation;
            const curr = getDisplayNumber(calculator.currentOperand);
            calculator.history = `${prev} ${op} ${curr} =`;
        }
        compute();
        calculator.shouldResetScreen = true;
      } 
      else if (key === 'Backspace') {
        deleteLast();
      } 
      else if (key === 'Escape') {
        resetAll();
      }
      updateDisplay();
});

// --- 4. VISUAL HELPERS ---

function triggerAnimation(button) {
    button.classList.add('active-key');
    setTimeout(() => button.classList.remove('active-key'), 100);
}

function highlightButton(key) {
    // Map Keyboard keys to button text
    let btn;
    if(key === 'Enter') key = '=';
    if(key === 'Backspace') key = 'C';
    if(key === 'Escape') key = 'AC';
    if(key === '/') key = '÷';
    if(key === '*') key = '×';

    // Find button by text content or data attribute logic would go here
    // For simplicity, we just look for text match in Array
    Array.from(buttons).forEach(b => {
        if(b.innerText === key || (key === 'C' && b.innerText === 'C')) {
            triggerAnimation(b);
        }
    });
}
