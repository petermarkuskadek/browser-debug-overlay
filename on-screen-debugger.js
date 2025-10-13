
(function() {
    // Jednoduchý panel
    const panel = document.createElement('div');
    panel.style.cssText = `
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 300px;
        background: #000;
        color: #0f0;
        font-family: monospace;
        font-size: 11px;
        overflow-y: auto;
        z-index: 99999;
        padding: 10px;
        border-top: 2px solid #0f0;
    `;
    
    if (document.body) {
        document.body.appendChild(panel);
    } else {
        document.addEventListener('DOMContentLoaded', () => document.body.appendChild(panel));
    }
    
    function log(type, msg, color) {
        const time = new Date().toLocaleTimeString('cs-CZ');
        panel.innerHTML += `<div style="color:${color};margin:3px 0;padding:3px;border-left:3px solid ${color};padding-left:5px;">[${time}] [${type}] ${msg}</div>`;
        panel.scrollTop = panel.scrollHeight;
    }
    
    // Console metody
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    const originalInfo = console.info;
    const originalDebug = console.debug;
    
    console.log = function(...args) {
        originalLog.apply(console, args);
        const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        log('LOG', msg, '#0f0');
    };
    
    console.error = function(...args) {
        originalError.apply(console, args);
        const msg = args.map(a => a instanceof Error ? `${a.message}\n${a.stack}` : String(a)).join(' ');
        log('ERROR', msg, '#f00');
    };
    
    console.warn = function(...args) {
        originalWarn.apply(console, args);
        const msg = args.map(a => String(a)).join(' ');
        log('WARN', msg, '#ff0');
    };
    
    console.info = function(...args) {
        originalInfo.apply(console, args);
        const msg = args.map(a => String(a)).join(' ');
        log('INFO', msg, '#00bfff');
    };
    
    console.debug = function(...args) {
        originalDebug.apply(console, args);
        const msg = args.map(a => String(a)).join(' ');
        log('DEBUG', msg, '#9370db');
    };
    
    // Zachyť všechny chyby
    window.addEventListener('error', function(event) {
        if (!event.message) {
            // Resource error
            const element = event.target;
            if (element && element.tagName) {
                const src = element.src || element.href;
                if (src) {
                    log('ERROR', `Nepodařilo se načíst ${element.tagName}: ${src}`, '#f00');
                }
            }
        } else {
            // Script error
            let errorMsg = event.message;
            if (event.filename) errorMsg += `\nSoubor: ${event.filename}`;
            if (event.lineno) errorMsg += `\nŘádek: ${event.lineno}:${event.colno}`;
            if (event.error && event.error.stack) errorMsg += `\n${event.error.stack}`;
            log('ERROR', errorMsg, '#f00');
        }
        return false;
    }, true);
    
    // Promise rejections
    window.addEventListener('unhandledrejection', function(event) {
        const reason = event.reason;
        let errorMsg = 'Promise Rejection: ';
        if (reason instanceof Error) {
            errorMsg += `${reason.message}\n${reason.stack || ''}`;
        } else {
            errorMsg += String(reason);
        }
        log('ERROR', errorMsg, '#f00');
    });
    
    // Network monitoring
    function addNetwork(method, url, status) {
        const color = status >= 200 && status < 300 ? '#0f0' : status >= 300 && status < 400 ? '#ff0' : '#f00';
        log('NET', `${method} ${status} ${url}`, color);
    }
    
    // Fetch
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        const url = typeof args[0] === 'string' ? args[0] : (args[0].url || 'unknown');
        const options = args[1] || {};
        const method = options.method || 'GET';
        
        return originalFetch.apply(this, args)
            .then(response => {
                addNetwork(method, url, response.status);
                return response;
            })
            .catch(error => {
                addNetwork(method, url, 'FAILED');
                log('ERROR', `Fetch: ${url} - ${error.message}`, '#f00');
                throw error;
            });
    };
    
    // XMLHttpRequest
    const originalXHROpen = XMLHttpRequest.prototype.open;
    const originalXHRSend = XMLHttpRequest.prototype.send;
    
    XMLHttpRequest.prototype.open = function(method, url) {
        this._method = method;
        this._url = url;
        return originalXHROpen.apply(this, arguments);
    };
    
    XMLHttpRequest.prototype.send = function() {
        const xhr = this;
        xhr.addEventListener('load', function() {
            addNetwork(xhr._method, xhr._url, xhr.status);
        });
        xhr.addEventListener('error', function() {
            addNetwork(xhr._method, xhr._url, 'FAILED');
            log('ERROR', `XHR: ${xhr._url}`, '#f00');
        });
        return originalXHRSend.apply(this, arguments);
    };
    
    // Existující resources
    function loadExistingResources() {
        try {
            const resources = performance.getEntriesByType('resource');
            resources.forEach(r => addNetwork('GET', r.name, '200'));
        } catch(e) {}
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadExistingResources);
    } else {
        setTimeout(loadExistingResources, 0);
    }
    
    log('INFO', '🚀 Debug panel ready', '#0ff');
})();
