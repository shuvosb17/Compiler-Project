# Mini Compiler Studio - Beautiful Web Frontend

A modern, beautiful web-based interface for your mini-compiler with syntax highlighting, real-time editing, and a professional IDE-like experience.

## 🌟 Features

- **Beautiful Modern UI**: Dark theme with gradient accents and smooth animations
- **Code Editor**: Syntax-aware editor with line numbers and tab support
- **Live Output Console**: Real-time compilation and execution results
- **Code Examples**: Pre-built examples to get started quickly
- **File Operations**: Upload, download, and save your code
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: Automatically saves your work

## 🚀 Quick Start

### Option 1: Demo Mode (Frontend Only)
Simply open `index.html` in your browser to try the demo mode with simulated execution.

```bash
# Open in default browser
start index.html
```

### Option 2: Full Backend Integration

1. **Install Node.js dependencies**:
```bash
npm init -y
npm install express cors
```

2. **Compile your mini-compiler**:
```bash
flex lexer.l
bison -d parser.y
gcc -o compiler.exe main.c parser.tab.c lex.yy.c ast.c
```

3. **Start the backend server**:
```bash
node server.js
```

4. **Open the frontend**:
Visit `http://localhost:3000` in your browser

## 📁 File Structure

```
mini-compiler/
├── index.html              # Main HTML file
├── styles.css              # Beautiful CSS styling
├── script.js              # Frontend JavaScript (demo mode)
├── script-backend.js      # Backend integration script
├── server.js              # Node.js backend server
├── README-frontend.md     # This file
└── compiler.exe           # Your compiled mini-compiler
```

## 🎨 Features Overview

### Code Editor
- **Line Numbers**: Automatic line numbering
- **Tab Support**: Press Tab for 4-space indentation
- **Syntax Aware**: Monospace font with proper spacing
- **Auto-save**: Saves to localStorage automatically

### Output Console
- **Formatted Output**: Clear, readable execution results
- **Error Highlighting**: Distinct colors for errors and success
- **Copy Function**: One-click copy to clipboard
- **Clear Option**: Reset output anytime

### Examples Library
- Basic Operations
- Conditional Statements
- For Loops
- Complex Programs

### Toolbar Actions
- **Run**: Compile and execute code
- **Clear**: Clear editor content
- **Format**: Auto-indent code
- **Download**: Save code as `.prog` file
- **Upload**: Load code from file
- **Examples**: Browse code examples

## 🔧 Backend Integration

To connect the frontend with your actual compiler:

1. The backend server (`server.js`) handles:
   - Receiving code from the frontend
   - Writing to temporary file
   - Executing the compiler
   - Returning results to frontend

2. Update `script.js` to use backend:
   - Replace the `compileAndRun` function
   - Use the code from `script-backend.js`

3. API Endpoints:
   - `POST /api/compile` - Compile and run code
   - `GET /api/health` - Check server status

## 🎯 Usage

1. **Write Code**: Type or paste your code in the editor
2. **Run**: Click the "Run Code" button
3. **View Results**: Check the output console
4. **Save**: Download your code or it auto-saves locally
5. **Load Examples**: Click "Examples" to try sample programs

## 🌈 Customization

### Colors
Edit `styles.css` to customize the color scheme:
```css
:root {
    --primary-color: #6366f1;
    --bg-primary: #0f172a;
    /* ... more variables ... */
}
```

### Examples
Add more examples in `script.js`:
```javascript
const examples = {
    yourExample: `your code here`
};
```

## 🛠️ Browser Compatibility

- Chrome/Edge (Recommended)
- Firefox
- Safari
- Opera

## 📝 Language Support

The mini-compiler supports:
- Variable declarations: `int`, `float`, `double`
- Arithmetic operators: `+`, `-`, `*`, `/`
- Comparison operators: `==`, `!=`, `<`, `>`, `<=`, `>=`
- Control flow: `if-else`, `for` loops
- Output: `printf(expression)`

## 🐛 Troubleshooting

### Demo Mode Issues
- Refresh the page
- Clear browser cache
- Check browser console for errors

### Backend Mode Issues
- Ensure Node.js is installed
- Check if server is running (`node server.js`)
- Verify compiler is compiled correctly
- Check server logs for errors

### Connection Issues
- Make sure server is running on port 3000
- Check firewall settings
- Try different browser

## 📄 Example Programs

### Basic Variables
```c
int x;
float y;

x = 10;
y = 20.5;

printf(x);
printf(y);
```

### Conditional
```c
int a;
a = 15;

if (a > 10) printf(100);
else printf(0);
```

### Loop
```c
int i;
for (i = 0; i < 5; i = i + 1;) {
    printf(i);
}
```

## 🎓 Learning Resources

The interface includes:
- Built-in language reference panel
- Example programs
- Inline help and tooltips

## 🚀 Future Enhancements

Potential improvements:
- Real syntax highlighting
- Code completion
- Debugging features
- Step-by-step execution
- AST visualization
- Dark/Light theme toggle

## 📞 Support

If you encounter issues:
1. Check the browser console
2. Verify compiler is working standalone
3. Test backend server separately
4. Check file permissions

## 📜 License

This frontend is part of your mini-compiler project.

---

Enjoy your beautiful Mini Compiler Studio! 🎉
