// Backend Server for Mini Compiler
// This Node.js server handles compilation and execution of the mini-compiler

const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Compile and run endpoint
app.post('/api/compile', async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
        return res.status(400).json({ 
            success: false, 
            error: 'No code provided' 
        });
    }
    
    const tempFile = path.join(__dirname, 'temp_input.prog');
    const compilerExe = path.join(__dirname, 'compiler.exe');
    
    try {
        // Write code to temporary file
        await fs.writeFile(tempFile, code, 'utf8');
        
        // Execute the compiler
        exec(`"${compilerExe}" "${tempFile}"`, { 
            timeout: 5000,
            maxBuffer: 1024 * 1024 
        }, async (error, stdout, stderr) => {
            // Clean up temp file
            try {
                await fs.unlink(tempFile);
            } catch (cleanupError) {
                console.error('Cleanup error:', cleanupError);
            }
            
            if (error) {
                // Check if it's a compilation error or runtime error
                if (stderr) {
                    return res.json({
                        success: false,
                        error: `Compilation Error:\n${stderr}`
                    });
                }
                
                return res.json({
                    success: false,
                    error: `Execution Error:\n${error.message}`
                });
            }
            
            // Success
            res.json({
                success: true,
                output: stdout || '(No output)',
                stderr: stderr || ''
            });
        });
        
    } catch (err) {
        console.error('Server error:', err);
        res.status(500).json({
            success: false,
            error: `Server Error: ${err.message}`
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Mini Compiler Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   Mini Compiler Server                     ║
║   Running on http://localhost:${PORT}      ║
╚════════════════════════════════════════════╝

To use the web interface:
1. Open http://localhost:${PORT} in your browser
2. Write your code in the editor
3. Click "Run Code" to compile and execute

Note: Make sure you have compiled the compiler:
      flex lexer.l
      bison -d parser.y
      gcc -o compiler.exe main.c parser.tab.c lex.yy.c ast.c
`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    process.exit(0);
});
