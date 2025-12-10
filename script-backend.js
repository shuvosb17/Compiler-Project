// Frontend script with backend integration
// Replace the simulateExecution functions in script.js with actual API calls

// Backend API configuration
const API_URL = 'http://localhost:3000/api';

// Compile and run code with actual backend
async function compileAndRun(code) {
    try {
        const response = await fetch(`${API_URL}/compile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code })
        });
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        return {
            success: false,
            error: `Network Error: ${error.message}\n\nMake sure the backend server is running:\nnode server.js`
        };
    }
}

// Modified run button handler for backend integration
async function runCodeWithBackend() {
    const code = codeEditor.value.trim();
    
    if (!code) {
        showOutput('Error: Please write some code first!', 'error');
        return;
    }
    
    setStatus('Compiling...', 'running');
    runBtn.disabled = true;
    runBtn.innerHTML = '<div class="loading"></div> Running...';
    
    try {
        const result = await compileAndRun(code);
        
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
}

// Check backend health
async function checkBackendHealth() {
    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();
        
        if (data.status === 'ok') {
            console.log('%c✓ Backend Connected', 'color: #10b981; font-weight: bold;');
            return true;
        }
    } catch (error) {
        console.log('%c✗ Backend Not Connected', 'color: #ef4444; font-weight: bold;');
        console.log('%cStart the server with: node server.js', 'color: #94a3b8;');
        return false;
    }
}

// Initialize backend connection
checkBackendHealth();

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { compileAndRun, checkBackendHealth };
}
