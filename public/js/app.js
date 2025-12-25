let allFunctions = {};
let currentView = 'home';

async function loadFunctions() {
    try {
        console.log('Fetching functions from API...');
        const response = await fetch('/api/functions');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Functions loaded:', data);

        if (!data || !data.bot || !data.smsg) {
            throw new Error('Invalid data structure received');
        }

        allFunctions = data;
        renderHome();
    } catch (error) {
        console.error('Error loading functions:', error);
        document.getElementById('content').innerHTML = `
            <div class="loading">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error loading functions: ${error.message}</p>
                <p style="margin-top: 1rem; color: var(--text-muted); font-size: 0.9rem;">
                    Please check if the server is running
                </p>
                <button onclick="loadFunctions()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: var(--secondary); color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Retry
                </button>
            </div>`;
    }
}

function updateBreadcrumb(path) {
    const breadcrumb = document.getElementById('breadcrumb');
    const content = document.getElementById('breadcrumbContent');

    if (path.length === 0) {
        breadcrumb.style.display = 'none';
        return;
    }

    breadcrumb.style.display = 'block';
    content.innerHTML = path.map((item, index) => {
        if (index === path.length - 1) {
            return `<span class="current">${item.label}</span>`;
        }
        return `<a href="#" onclick="navigate('${item.link}'); return false;">${item.label}</a><span>/</span>`;
    }).join('');
}

function renderHome() {
    currentView = 'home';
    updateBreadcrumb([]);

    const botCount = Object.keys(allFunctions.bot || {}).length;
    const smsgCount = Object.keys(allFunctions.smsg || {}).length;

    document.getElementById('content').innerHTML = `
        <h2>Welcome to DHX ZY BOT Documentation</h2>
        <p class="intro-text">
            Comprehensive documentation for <span class="highlight">DHX ZY BOT</span> API functions. 
            This documentation covers all available bot functions and message object methods.
        </p>

        <div class="home-grid">
            <div class="card" onclick="renderFunctionList('bot')">
                <i class="fas fa-robot"></i>
                <span class="count">${botCount}</span>
                <h3>Bot Functions</h3>
                <p>Core bot API functions for sending messages, media, and managing chats</p>
            </div>

            <div class="card" onclick="renderFunctionList('smsg')">
                <i class="fas fa-comment-dots"></i>
                <span class="count">${smsgCount}</span>
                <h3>Message Object (m)</h3>
                <p>Message object methods for replying, downloading, and interacting with messages</p>
            </div>
        </div>

        <h3 style="margin-top: 2rem; color: var(--text-primary);">Key Features</h3>
        <ul class="feature-list">
            <li>Send messages, media, and files with rich formatting options</li>
            <li>Upload photos, videos, audio, documents, and stickers</li>
            <li>Create interactive keyboards and inline buttons</li>
            <li>Download and process media from messages</li>
            <li>Manage group chats, members, and permissions</li>
            <li>Utility functions for delays, formatting, and more</li>
        </ul>
    `;

    renderSidebar('home');
}

function renderSidebar(view, activeFunc = null) {
    const sidebar = document.getElementById('sidebarContent');

    if (view === 'home') {
        sidebar.innerHTML = `
            <h3>Navigation</h3>
            <ul>
                <li><a href="#" onclick="renderHome(); return false;" class="active">Home</a></li>
                <li><a href="#" onclick="renderFunctionList('bot'); return false;">Bot Functions</a></li>
                <li><a href="#" onclick="renderFunctionList('smsg'); return false;">Message Object</a></li>
            </ul>
        `;
    } else if (view === 'bot' || view === 'smsg') {
        const functions = allFunctions[view] || {};
        const funcList = Object.keys(functions).map(key => {
            const funcName = key.split('.').pop();
            const isActive = activeFunc === funcName ? 'class="active"' : '';
            return `<li><a href="#" onclick="renderFunction('${view}', '${funcName}'); return false;" ${isActive}>${funcName}</a></li>`;
        }).join('');

        sidebar.innerHTML = `
            <h3>Navigation</h3>
            <ul>
                <li><a href="#" onclick="renderHome(); return false;">Home</a></li>
                <li><a href="#" onclick="renderFunctionList('bot'); return false;" ${view === 'bot' ? 'class="active"' : ''}>Bot Functions</a></li>
                <li><a href="#" onclick="renderFunctionList('smsg'); return false;" ${view === 'smsg' ? 'class="active"' : ''}>Message Object</a></li>
            </ul>
            <h3 style="margin-top: 1.5rem;">Functions</h3>
            <ul>${funcList}</ul>
        `;
    }
}

function renderFunctionList(type) {
    currentView = type;
    const functions = allFunctions[type] || {};
    const title = type === 'bot' ? 'Bot Functions' : 'Message Object Methods';

    updateBreadcrumb([
        { label: 'Home', link: 'home' },
        { label: title, link: type }
    ]);

    const funcItems = Object.entries(functions).map(([key, func]) => {
        const funcName = key.split('.').pop();
        return `
            <div class="func-list-item">
                <a href="#" onclick="renderFunction('${type}', '${funcName}'); return false;">
                    ${key}
                </a>
                <p>${func.description}</p>
            </div>
        `;
    }).join('');

    document.getElementById('content').innerHTML = `
        <h2>${title}</h2>
        <p class="intro-text">
            ${type === 'bot' 
                ? 'Core bot API functions for comprehensive bot functionality including messaging, media handling, and chat management.' 
                : 'Methods available on message objects (m) for quick interactions, replies, and media operations.'}
        </p>
        ${funcItems}
    `;

    renderSidebar(type);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function highlightCode(code) {
    code = escapeHtml(code);
    code = code.replace(/\b(await|async|const|let|var|if|else|return|function|class|new|try|catch|throw)\b/g, '<span class="keyword">$1</span>');
    code = code.replace(/(['"`])[^'"`]*?\1/g, '<span class="string">$&</span>');
    code = code.replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g, '<span class="function">$1</span>(');
    code = code.replace(/\.([a-zA-Z_$][a-zA-Z0-9_$]*)/g, '.<span class="property">$1</span>');
    code = code.replace(/\b(\d+)\b/g, '<span class="number">$1</span>');
    return code;
}

function renderFunction(type, funcName) {
    const fullName = type === 'bot' ? `bot.${funcName}` : funcName.startsWith('quoted.') ? `m.quoted.${funcName.replace('quoted.', '')}` : `m.${funcName}`;
    const func = allFunctions[type][fullName];

    if (!func) {
        document.getElementById('content').innerHTML = `
            <div class="loading">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Function not found</p>
            </div>`;
        return;
    }

    const typeTitle = type === 'bot' ? 'Bot Functions' : 'Message Object Methods';

    updateBreadcrumb([
        { label: 'Home', link: 'home' },
        { label: typeTitle, link: type },
        { label: fullName, link: '' }
    ]);

    const params = func.params.map(param => `
        <div class="param-item">
            <div class="param-name">
                ${param.name}
                <span class="param-type">${param.type}</span>
            </div>
            <div class="param-desc">${param.desc}</div>
        </div>
    `).join('');

    const highlightedCode = highlightCode(func.example);

    document.getElementById('content').innerHTML = `
        <div class="function-detail">
            <h2>${fullName}</h2>

            <div class="description">
                ${func.description}
            </div>

            <div class="params-section">
                <h3><i class="fas fa-list"></i> Parameters</h3>
                ${params}
            </div>

            <div class="example-section">
                <h3><i class="fas fa-code"></i> Example Code</h3>
                <div class="code-block">
                    <button class="copy-btn" onclick="copyCode(this)">
                        <i class="fas fa-copy"></i> Copy
                    </button>
                    <pre>${highlightedCode}</pre>
                </div>
            </div>
        </div>
    `;

    renderSidebar(type, funcName);
}

function copyCode(button) {
    const codeBlock = button.parentElement;
    const code = codeBlock.querySelector('pre').textContent;

    navigator.clipboard.writeText(code).then(() => {
        const originalHtml = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Copied!';
        button.style.background = '#10b981';

        setTimeout(() => {
            button.innerHTML = originalHtml;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

function searchFunctions() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const sidebar = document.getElementById('sidebarContent');

    if (!searchTerm) {
        renderSidebar(currentView);
        return;
    }

    const allFuncs = [];
    Object.entries(allFunctions).forEach(([type, funcs]) => {
        Object.entries(funcs).forEach(([key, func]) => {
            if (key.toLowerCase().includes(searchTerm) || 
                func.description.toLowerCase().includes(searchTerm)) {
                const funcName = key.split('.').pop();
                allFuncs.push({
                    type,
                    key,
                    funcName,
                    description: func.description
                });
            }
        });
    });

    if (allFuncs.length === 0) {
        sidebar.innerHTML = `
            <h3>Search Results</h3>
            <p style="color: var(--text-muted); padding: 1rem;">No functions found</p>
        `;
        return;
    }

    const results = allFuncs.map(f => 
        `<li><a href="#" onclick="renderFunction('${f.type}', '${f.funcName}'); return false;">${f.key}</a></li>`
    ).join('');

    sidebar.innerHTML = `
        <h3>Search Results</h3>
        <ul>${results}</ul>
    `;
}

function navigate(link) {
    if (link === 'home') {
        renderHome();
    } else if (link === 'bot' || link === 'smsg') {
        renderFunctionList(link);
    }
}

document.addEventListener('DOMContentLoaded', loadFunctions);