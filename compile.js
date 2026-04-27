const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const pages = ['index.html', 'map.html', 'routes.html', 'admin.html', 'login.html', 'add-bin.html'];

let allHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Smart Waste Management System</title>';
allHtml += '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />';
allHtml += '<style>body { font-family: sans-serif; margin: 0; background: #f3f4f6; } .spa-page { display: none; } .spa-page.active { display: block; }</style>';
allHtml += '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>';
allHtml += '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>';
allHtml += '</head><body>';

// Add Firebase Global
let fbConfig = fs.readFileSync(path.join(publicDir, 'firebase-config.js'), 'utf-8');
fbConfig = fbConfig.replace(/export\s+\{([^}]+)\};*/gi, 'window.auth = auth; window.db = db;');
allHtml += '<script type="module">' + fbConfig + '</script>';

allHtml += '<script type="module">window.showPage = function(p) { document.querySelectorAll(".spa-page").forEach(function(el){ el.className="spa-page"; }); document.getElementById("page-"+p).className="spa-page active"; window.dispatchEvent(new Event("resize")); };</script>';

for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const name = p.replace('.html', '').replace('index', 'dashboard').replace('add-bin', 'addbin');
    let content = fs.readFileSync(path.join(publicDir, p), 'utf-8');

    // Replace unique ids
    if (name === 'map') {
        content = content.replace(/id="map"/g, 'id="status-map"').replace(/L\.map\('map'\)/g, "L.map('status-map')");
    }
    if (name === 'routes') {
        content = content.replace(/id="map"/g, 'id="routes-map"').replace(/L\.map\('map'\)/g, "L.map('routes-map')");
    }
    if (name === 'addbin') {
        content = content.replace(/id="map-add-bin"/g, 'id="user-map-add-bin"').replace(/L\.map\('map-add-bin'\)/g, "L.map('user-map-add-bin')");
        content = content.replace(/id="submit-btn"/g, 'id="addbin-submit-btn"').replace(/getElementById\('submit-btn'\)/g, "getElementById('addbin-submit-btn')");
    }
    if (name === 'login') {
        content = content.replace(/id="submit-btn"/g, 'id="login-submit-btn"').replace(/getElementById\('submit-btn'\)/g, "getElementById('login-submit-btn')");
    }

    // Replace Links
    content = content.replace(/href="\/"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;dashboard&quot;)"');
    content = content.replace(/href="\/?index\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;dashboard&quot;)"');
    content = content.replace(/href="\/?map\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;map&quot;)"');
    content = content.replace(/href="\/?routes\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;routes&quot;)"');
    content = content.replace(/href="\/?admin\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;admin&quot;)"');
    content = content.replace(/href="\/?login\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;login&quot;)"');
    content = content.replace(/href="\/?add-bin\.html"/g, 'href="javascript:void(0)" onclick="window.showPage(&quot;addbin&quot;)"');
    
    // Replace window locations
    content = content.replace(/window\.location\.href\s*=\s*['"]\/*['"]/g, 'window.showPage("dashboard")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?index\.html['"]/g, 'window.showPage("dashboard")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?map\.html['"]/g, 'window.showPage("map")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?routes\.html['"]/g, 'window.showPage("routes")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?admin\.html['"]/g, 'window.showPage("admin")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?login\.html['"]/g, 'window.showPage("login")');
    content = content.replace(/window\.location\.href\s*=\s*['"]\/?add-bin\.html['"]/g, 'window.showPage("addbin")');

    // Extract Body
    const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let body = bodyMatch ? bodyMatch[1] : '';

    // Extract Scripts
    let pageScripts = '';
    body = body.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, function(m, p1) {
        if (m.includes('src=')) return '';
        pageScripts += p1 + '\n';
        return '';
    });
    // Replace imports
    pageScripts = pageScripts.replace(/import\s+\{\s*auth\s*,\s*db\s*\}\s*from\s*['"][^'"]+firebase-config\.js['"];/g, 'const auth = window.auth; const db = window.db;');
    
    // Extract CSS
    const styleMatch = content.match(/<style>([\s\S]*?)<\/style>/i);
    let css = styleMatch ? styleMatch[1] : '';
    // simple prefix
    css = css.replace(/(^|\})([^\}]+)(\{)/g, function(m, p1, p2, p3) {
        if(p2.includes('@') || p2.includes(':root') || p2.includes('body')) return m;
        return p1 + p2.split(',').map(function(s) { return '#page-' + name + ' ' + s.trim(); }).join(', ') + p3;
    });

    allHtml += '<style>' + css + '</style>';
    const act = (name === 'dashboard') ? ' active' : '';
    allHtml += '<div id="page-' + name + '" class="spa-page' + act + '">' + body + '</div>';
    
    if (pageScripts.trim()) {
        allHtml += '<script type="module">' + pageScripts + '</script>';
    }
}

allHtml += '</body></html>';
fs.writeFileSync(path.join(publicDir, 'app.html'), allHtml);
console.log('Done!');
