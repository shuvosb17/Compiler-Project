// DOM Elements
const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const outputConsole = document.getElementById('outputConsole');
const runBtn = document.getElementById('runBtn');
const clearBtn = document.getElementById('clearBtn');
const clearOutputBtn = document.getElementById('clearOutputBtn');
const copyOutputBtn = document.getElementById('copyOutputBtn');
const formatBtn = document.getElementById('formatBtn');
const downloadBtn = document.getElementById('downloadBtn');
const uploadBtn = document.getElementById('uploadBtn');
const fileInput = document.getElementById('fileInput');
const examplesBtn = document.getElementById('examplesBtn');
const examplesModal = document.getElementById('examplesModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const statusBadge = document.getElementById('statusBadge');

// Code Examples
const examples = {
    basic: `int a;
float b;
double c;

a = 10;
b = 20.5;
c = a + b;

printf(a);
printf(b);
printf(c);`,

    conditional: `int x;
float y;

x = 15;
y = 10;

if (x > y) printf(x);
else printf(y);

if (x == 15) {
    printf(100);
}

if (y < 5) printf(1);
else printf(0);`,

    loop: `int i;
int sum;

sum = 0;

for (i = 1; i <= 10; i = i + 1;) {
    sum = sum + i;
    printf(sum);
}

printf(sum);`,

    complex: `int a;
float b;
double c;

a = 1.3;
b = 2.5;
c = a + b * 2;

printf(a);
printf(b);
printf(c);

if (a > 3) printf(a);
else printf(b);

for (a = 0; a < 7; a = a + 1;) printf(a);`
};

// Initialize
function init() {
    updateLineNumbers();
    loadFromLocalStorage();
    
    // Load default example if editor is empty
    if (!codeEditor.value.trim()) {
        codeEditor.value = examples.basic;
        updateLineNumbers();
    }
}

// Update line numbers
function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    lineNumbers.innerHTML = '';
    for (let i = 1; i <= lines; i++) {
        const span = document.createElement('span');
        span.textContent = i;
        lineNumbers.appendChild(span);
    }
}

// Sync scroll between editor and line numbers
codeEditor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
});

// Update line numbers on input
codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    saveToLocalStorage();
});

// Handle tab key in editor
codeEditor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        const value = codeEditor.value;
        
        codeEditor.value = value.substring(0, start) + '    ' + value.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
        updateLineNumbers();
    }
});

// Save code to localStorage
function saveToLocalStorage() {
    localStorage.setItem('miniCompilerCode', codeEditor.value);
}

// Load code from localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('miniCompilerCode');
    if (saved) {
        codeEditor.value = saved;
    }
}

// Set status
function setStatus(text, type = 'ready') {
    const icon = statusBadge.querySelector('i');
    const span = statusBadge.querySelector('span');
    
    statusBadge.className = 'status-badge';
    if (type !== 'ready') {
        statusBadge.classList.add(type);
    }
    
    span.textContent = text;
}

// Run Code
runBtn.addEventListener('click', async () => {
    const code = codeEditor.value.trim();
    
    if (!code) {
        showOutput('Error: Please write some code first!', 'error');
        return;
    }
    
    setStatus('Compiling...', 'running');
    runBtn.disabled = true;
    runBtn.innerHTML = '<div class="loading"></div> Running...';
    
    try {
        // Save code to temporary file
        const tempFile = 'temp_input.prog';
        await saveCodeToFile(code, tempFile);
        
        // Compile and run
        const result = await compileAndRun(tempFile);
        
        if (result.success) {
            showOutput(result.output, 'success');
            setStatus('Execution Complete', 'ready');
        } else {
            showOutput(result.error, 'error');
            setStatus('Error', 'error');
        }
    } catch (error) {
        showOutput(`Error: ${error.message}`, 'error');
        setStatus('Error', 'error');
    } finally {
        runBtn.disabled = false;
        runBtn.innerHTML = '<i class="fas fa-play"></i> Run Code';
        setTimeout(() => setStatus('Ready', 'ready'), 3000);
    }
});

// Save code to file (simulated - in real implementation, this would use backend)
async function saveCodeToFile(code, filename) {
    // In a real implementation, you would send this to a backend server
    // For now, we'll simulate the compilation process
    return new Promise((resolve) => {
        setTimeout(() => resolve(), 100);
    });
}

// Compile and run code (simulated)
async function compileAndRun(filename) {
    return new Promise((resolve) => {
        setTimeout(() => {
            try {
                // Simulate compilation and execution
                const result = simulateExecution(codeEditor.value);
                resolve(result);
            } catch (error) {
                resolve({
                    success: false,
                    error: error.message
                });
            }
        }, 500);
    });
}

// Simulate code execution
function simulateExecution(code) {
    // Remove multi-line comments /* */
    code = code.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // Remove single-line comments //
    code = code.replace(/\/\/.*$/gm, '');
    
    // Remove curly braces (treat them as statement delimiters)
    code = code.replace(/[{}]/g, '');
    
    const lines = code.split('\n').map(line => line.trim()).filter(line => line);
    const variables = {};
    const output = [];
    
    output.push('========== Mini Compiler Execution ==========');
    output.push(`File: temp_input.prog`);
    output.push(`Time: ${new Date().toLocaleString()}`);
    output.push('--------------------------------------------');
    
    try {
        let i = 0;
        while (i < lines.length) {
            let line = lines[i];
            
            // Variable declaration
            if (line.match(/^(int|float|double)\s+(\w+);$/)) {
                const match = line.match(/^(int|float|double)\s+(\w+);$/);
                variables[match[2]] = 0;
                i++;
                continue;
            }
            
            // Assignment
            if (line.match(/^(\w+)\s*=\s*(.+);$/)) {
                const match = line.match(/^(\w+)\s*=\s*(.+);$/);
                const varName = match[1];
                const expr = match[2];
                
                // Check if variable is declared before assignment
                if (!(varName in variables)) {
                    throw new Error(`Undeclared variable '${varName}' - must declare with int, float, or double first`);
                }
                
                variables[varName] = evaluateExpression(expr, variables);
                i++;
                continue;
            }
            
            // Printf
            if (line.match(/^printf\s*\((.+)\);$/)) {
                const match = line.match(/^printf\s*\((.+)\);$/);
                const expr = match[1];
                const value = evaluateExpression(expr, variables);
                output.push(value.toString());
                i++;
                continue;
            }
            
            // If-else statement
            if (line.match(/^if\s*\(/)) {
                const match = line.match(/^if\s*\((.+?)\)\s*(.*)$/);
                const condition = match[1];
                let thenPart = match[2];
                
                // Check if condition is true
                const conditionResult = evaluateExpression(condition, variables);
                
                // If there's a statement on the same line
                if (thenPart && !thenPart.startsWith('else')) {
                    if (conditionResult) {
                        // Execute the then part
                        if (thenPart.match(/printf\s*\((.+)\);$/)) {
                            const printMatch = thenPart.match(/printf\s*\((.+)\);$/);
                            const value = evaluateExpression(printMatch[1], variables);
                            output.push(value.toString());
                        }
                    }
                    // Check for else on next line
                    if (i + 1 < lines.length && lines[i + 1].startsWith('else')) {
                        i++; // Move to else line
                        if (!conditionResult) {
                            const elsePart = lines[i].replace(/^else\s*/, '');
                            if (elsePart.match(/printf\s*\((.+)\);$/)) {
                                const printMatch = elsePart.match(/printf\s*\((.+)\);$/);
                                const value = evaluateExpression(printMatch[1], variables);
                                output.push(value.toString());
                            }
                        }
                    }
                } else {
                    // Multi-line if: next line is the then statement
                    i++;
                    if (i < lines.length) {
                        const thenStmt = lines[i];
                        if (conditionResult) {
                            if (thenStmt.match(/printf\s*\((.+)\);$/)) {
                                const printMatch = thenStmt.match(/printf\s*\((.+)\);$/);
                                const value = evaluateExpression(printMatch[1], variables);
                                output.push(value.toString());
                            }
                        }
                        // Check for else
                        if (i + 1 < lines.length && lines[i + 1].startsWith('else')) {
                            i++; // Move to else
                            i++; // Move to else statement
                            if (!conditionResult && i < lines.length) {
                                const elseStmt = lines[i];
                                if (elseStmt.match(/printf\s*\((.+)\);$/)) {
                                    const printMatch = elseStmt.match(/printf\s*\((.+)\);$/);
                                    const value = evaluateExpression(printMatch[1], variables);
                                    output.push(value.toString());
                                }
                            }
                        }
                    }
                }
                i++;
                continue;
            }
            
            // For loop
            if (line.match(/^for\s*\(/)) {
                const match = line.match(/^for\s*\((.+?);(.+?);(.+?);?\)\s*(.*)$/);
                if (match) {
                    const init = match[1].trim();
                    const condition = match[2].trim();
                    const increment = match[3].trim();
                    let loopBody = match[4].trim();
                    
                    // Execute initialization
                    if (init.match(/(\w+)\s*=\s*(.+)/)) {
                        const initMatch = init.match(/(\w+)\s*=\s*(.+)/);
                        const loopVar = initMatch[1];
                        
                        // Check if loop variable is declared
                        if (!(loopVar in variables)) {
                            throw new Error(`Undeclared variable '${loopVar}' in for loop - must declare with int, float, or double first`);
                        }
                        
                        variables[loopVar] = evaluateExpression(initMatch[2], variables);
                    }
                    
                    // If body is not on the same line, get it from next line
                    if (!loopBody) {
                        i++;
                        loopBody = i < lines.length ? lines[i] : '';
                    }
                    
                    // Execute loop
                    let iterations = 0;
                    const maxIterations = 1000; // Prevent infinite loops
                    while (evaluateExpression(condition, variables) && iterations < maxIterations) {
                        // Execute loop body
                        if (loopBody.match(/printf\s*\((.+)\);$/)) {
                            const printMatch = loopBody.match(/printf\s*\((.+)\);$/);
                            const value = evaluateExpression(printMatch[1], variables);
                            output.push(value.toString());
                        } else if (loopBody.match(/(\w+)\s*=\s*(.+);$/)) {
                            // Handle assignment in loop body
                            const assignMatch = loopBody.match(/(\w+)\s*=\s*(.+);$/);
                            variables[assignMatch[1]] = evaluateExpression(assignMatch[2], variables);
                        }
                        
                        // Execute increment
                        if (increment.match(/(\w+)\s*=\s*(.+)/)) {
                            const incrMatch = increment.match(/(\w+)\s*=\s*(.+)/);
                            variables[incrMatch[1]] = evaluateExpression(incrMatch[2], variables);
                        }
                        
                        iterations++;
                    }
                }
                i++;
                continue;
            }
            
            i++;
        }
        
        output.push('============================================');
        
        return {
            success: true,
            output: output.join('\n')
        };
    } catch (error) {
        return {
            success: false,
            error: `Runtime Error: ${error.message}`
        };
    }
}

// Evaluate mathematical expression
function evaluateExpression(expr, variables) {
    try {
        // Check for undeclared variables
        const varPattern = /\b[a-zA-Z_]\w*\b/g;
        const varsInExpr = expr.match(varPattern) || [];
        
        for (let varName of varsInExpr) {
            // Skip if it's a number or looks like a number
            if (!isNaN(varName)) continue;
            
            // Check if variable is declared
            if (!(varName in variables)) {
                throw new Error(`Undeclared variable '${varName}' used in expression`);
            }
        }
        
        // Replace variable names with their values
        let evalExpr = expr;
        for (let varName in variables) {
            evalExpr = evalExpr.replace(new RegExp('\\b' + varName + '\\b', 'g'), variables[varName]);
        }
        
        // Evaluate the expression
        return eval(evalExpr);
    } catch (error) {
        throw new Error(error.message || `Cannot evaluate expression: ${expr}`);
    }
}

// Show output
function showOutput(text, type = 'normal') {
    outputConsole.innerHTML = '';
    
    const outputDiv = document.createElement('div');
    
    if (type === 'error') {
        outputDiv.className = 'output-error';
    } else if (type === 'success') {
        outputDiv.className = 'output-success';
    }
    
    // Preserve formatting
    outputDiv.innerHTML = text.split('\n').map(line => 
        `<div class="output-line">${escapeHtml(line)}</div>`
    ).join('');
    
    outputConsole.appendChild(outputDiv);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Clear editor
clearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear the editor?')) {
        codeEditor.value = '';
        updateLineNumbers();
        saveToLocalStorage();
    }
});

// Clear output
clearOutputBtn.addEventListener('click', () => {
    outputConsole.innerHTML = `
        <div class="welcome-message">
            <i class="fas fa-rocket"></i>
            <h3>Output Cleared</h3>
            <p>Write code and click "Run Code" to see the results.</p>
        </div>
    `;
});

// Copy output
copyOutputBtn.addEventListener('click', () => {
    const text = outputConsole.innerText;
    navigator.clipboard.writeText(text).then(() => {
        const originalHTML = copyOutputBtn.innerHTML;
        copyOutputBtn.innerHTML = '<i class="fas fa-check"></i>';
        setTimeout(() => {
            copyOutputBtn.innerHTML = originalHTML;
        }, 2000);
    });
});

// Format code (basic indentation)
formatBtn.addEventListener('click', () => {
    const lines = codeEditor.value.split('\n');
    let indentLevel = 0;
    const formatted = [];
    
    for (let line of lines) {
        const trimmed = line.trim();
        
        if (trimmed.includes('}')) indentLevel--;
        
        formatted.push('    '.repeat(Math.max(0, indentLevel)) + trimmed);
        
        if (trimmed.includes('{')) indentLevel++;
    }
    
    codeEditor.value = formatted.join('\n');
    updateLineNumbers();
    saveToLocalStorage();
});

// Download code
downloadBtn.addEventListener('click', () => {
    const code = codeEditor.value;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'program.prog';
    a.click();
    URL.revokeObjectURL(url);
});

// Upload file
uploadBtn.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            codeEditor.value = e.target.result;
            updateLineNumbers();
            saveToLocalStorage();
        };
        reader.readAsText(file);
    }
});

// Examples modal
examplesBtn.addEventListener('click', () => {
    examplesModal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    examplesModal.classList.remove('active');
});

examplesModal.addEventListener('click', (e) => {
    if (e.target === examplesModal) {
        examplesModal.classList.remove('active');
    }
});

// Load example
document.querySelectorAll('.example-card').forEach(card => {
    card.addEventListener('click', () => {
        const exampleType = card.dataset.example;
        codeEditor.value = examples[exampleType];
        updateLineNumbers();
        saveToLocalStorage();
        examplesModal.classList.remove('active');
    });
});

// Initialize on load
init();

// Note to connect with actual backend
console.log('%c⚠️ Important: Frontend Demo Mode', 'color: #f59e0b; font-size: 16px; font-weight: bold;');
console.log('%cThis is a frontend simulation. To run actual code:', 'color: #94a3b8; font-size: 14px;');
console.log('%c1. Create a backend server (Node.js, Python, etc.)', 'color: #94a3b8;');
console.log('%c2. Connect the frontend to execute actual compiler commands', 'color: #94a3b8;');
console.log('%c3. Replace simulateExecution() with actual API calls', 'color: #94a3b8;');
