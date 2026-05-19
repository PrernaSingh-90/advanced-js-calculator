const calculator = {
     currentOperand: '0',
     previousOperand: '',
     operation: undefined,
     history: '',
     shouldResetScreen: false, 
     isError: false,
 };

//  DOM SELECTION
const prevDisplay = document.querySelector('[data-previous-operand]');
const currDisplay = document.querySelector('[data-current-operand]');
const buttons = document.querySelectorAll('button');

 function appendNumber(number) {
    if(calculator.isError) return;

    
    if(calculator.shouldResetScreen) {
        calculator.currentOperand = '';
        calculator.shouldResetScreen = false;
        calculator.history = '';
    }

    
    if(number === '.' && calculator.currentOperand.includes('.')) return;

    if(number === '0' && calculator.currentOperand === '0') return;

    if(number === '.' && calculator.currentOperand === '') {
        calculator.currentOperand = '0.';
        return;
    }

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
        if(calculator.previousOperand !== '') {
            calculator.operation = operation;
        }
        return;
    }

    if(calculator.previousOperand !== '') {
        compute();
    }

    calculator.operation = operation;
    calculator.previousOperand = calculator.currentOperand;
    calculator.currentOperand = '';
 }

function compute() {
    let computation;
    const prev = parseFloat(calculator.previousOperand);
    const current = parseFloat(calculator.currentOperand);

    if(isNaN(prev) || isNaN(current)) return;

    switch (calculator.operation) {
        case '+':
            computation = prev + current;
            break;
        case '−': 
        case '-':
            computation = prev - current;  
            break;
        case '×':
        case '*':
            computation = prev * current;
            break;
        case '÷':
        case '/': 
    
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

    
    computation = Math.round(computation * 100000000) / 100000000;

    calculator.currentOperand = computation;
    calculator.operation = undefined;
    calculator.previousOperand = '';
}


function deleteLast() {
    if(calculator.isError) return; 
    if(calculator.shouldResetScreen) return;

    calculator.currentOperand = calculator.currentOperand.toString().slice(0, -1);
    if(calculator.currentOperand === '') calculator.currentOperand = '0';
}


function resetAll() {
    calculator.currentOperand = '0';
    calculator.previousOperand = '';
    calculator.operation = undefined;
    calculator.history = '';
    calculator.shouldResetScreen = false;
    calculator.isError = false;
}

//  --- 2. DISPLAY UPDATES ---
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

buttons.forEach(button => {
    button.addEventListener('click', () => {
        triggerAnimation(button);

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

document.addEventListener('keydown', (e) => {
    let key = e.key;
    highlightButton(key);
    
    if((key >= 0 && key <= 9) || key === '.') {
        appendNumber(key);
    }
     else if (key === '+' || key === '-' || key === '*' || key === '/') {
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
    let btn;
    if(key === 'Enter') key = '=';
    if(key === 'Backspace') key = 'C';
    if(key === 'Escape') key = 'AC';
    if(key === '/') key = '÷';
    if(key === '*') key = '×';

    Array.from(buttons).forEach(b => {
        if(b.innerText === key || (key === 'C' && b.innerText === 'C')) {
            triggerAnimation(b);
        }
    });
}
