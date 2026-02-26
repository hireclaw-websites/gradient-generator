/** GradientGen - CSS Gradient Generator */

// ===== State Management =====
const state = {
    type: 'linear',
    angle: 90,
    radialPosition: 'center center',
    colorStops: [
        { color: '#667eea', position: 0 },
        { color: '#764ba2', position: 100 }
    ]
};

// ===== Preset Gradients =====
const presets = [
    { name: 'Ocean', gradient: 'linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%)', colors: ['#2193b0', '#6dd5ed'] },
    { name: 'Sunset', gradient: 'linear-gradient(90deg, #f12711 0%, #f5af19 100%)', colors: ['#f12711', '#f5af19'] },
    { name: 'Purple', gradient: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', colors: ['#667eea', '#764ba2'] },
    { name: 'Berry', gradient: 'linear-gradient(90deg, #8e2de2 0%, #4a00e0 100%)', colors: ['#8e2de2', '#4a00e0'] },
    { name: 'Mango', gradient: 'linear-gradient(90deg, #ffe259 0%, #ffa751 100%)', colors: ['#ffe259', '#ffa751'] },
    { name: 'Lime', gradient: 'linear-gradient(90deg, #56ab2f 0%, #a8e063 100%)', colors: ['#56ab2f', '#a8e063'] },
    { name: 'Cherry', gradient: 'linear-gradient(90deg, #eb3349 0%, #f45c43 100%)', colors: ['#eb3349', '#f45c43'] },
    { name: 'Sky', gradient: 'linear-gradient(90deg, #2980b9 0%, #6dd5fa 100%)', colors: ['#2980b9', '#6dd5fa'] },
    { name: 'Neon', gradient: 'linear-gradient(90deg, #b3ffab 0%, #12fff7 100%)', colors: ['#b3ffab', '#12fff7'] },
    { name: 'Fire', gradient: 'linear-gradient(90deg, #ff416c 0%, #ff4b2b 100%)', colors: ['#ff416c', '#ff4b2b'] },
    { name: 'Night', gradient: 'linear-gradient(90deg, #0f2027 0%, #203a43 50%, #2c5364 100%)', colors: ['#0f2027', '#203a43', '#2c5364'] },
    { name: 'Candy', gradient: 'linear-gradient(90deg, #ff9a9e 0%, #fecfef 100%)', colors: ['#ff9a9e', '#fecfef'] }
];

// ===== DOM Elements =====
const elements = {
    preview: document.getElementById('gradientPreview'),
    typeBtns: document.querySelectorAll('.type-btn'),
    angleControl: document.getElementById('angleControl'),
    radialControl: document.getElementById('radialControl'),
    angleSlider: document.getElementById('angleSlider'),
    angleValue: document.getElementById('angleValue'),
    angleWheel: document.getElementById('angleWheel'),
    angleIndicator: document.getElementById('angleIndicator'),
    posBtns: document.querySelectorAll('.pos-btn'),
    colorStops: document.getElementById('colorStops'),
    addColorBtn: document.getElementById('addColorBtn'),
    cssOutput: document.getElementById('cssOutput'),
    copyBtn: document.getElementById('copyBtn'),
    randomBtn: document.getElementById('randomBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    presetsGrid: document.getElementById('presetsGrid'),
    downloadCanvas: document.getElementById('downloadCanvas')
};

// ===== Initialization =====
function init() {
    renderColorStops();
    renderPresets();
    updateGradient();
    attachEventListeners();
}

// ===== Event Listeners =====
function attachEventListeners() {
    // Type toggle
    elements.typeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.typeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.type = btn.dataset.type;
            
            if (state.type === 'linear') {
                elements.angleControl.classList.remove('hidden');
                elements.radialControl.classList.add('hidden');
            } else {
                elements.angleControl.classList.add('hidden');
                elements.radialControl.classList.remove('hidden');
            }
            
            updateGradient();
        });
    });

    // Angle slider
    elements.angleSlider.addEventListener('input', (e) => {
        state.angle = parseInt(e.target.value);
        elements.angleValue.textContent = state.angle;
        updateAngleIndicator();
        updateGradient();
    });

    // Angle wheel
    elements.angleWheel.addEventListener('click', (e) => {
        const rect = elements.angleWheel.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const degrees = Math.round((angle * 180 / Math.PI + 90 + 360) % 360);
        state.angle = degrees;
        elements.angleSlider.value = degrees;
        elements.angleValue.textContent = degrees;
        updateAngleIndicator();
        updateGradient();
    });

    // Radial position
    elements.posBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.posBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.radialPosition = btn.dataset.pos;
            updateGradient();
        });
    });

    // Add color
    elements.addColorBtn.addEventListener('click', () => {
        if (state.colorStops.length < 8) {
            const lastStop = state.colorStops[state.colorStops.length - 1];
            const newPosition = Math.min(100, lastStop.position + 10);
            state.colorStops.push({
                color: getRandomColor(),
                position: newPosition
            });
            state.colorStops.sort((a, b) => a.position - b.position);
            renderColorStops();
            updateGradient();
        }
    });

    // Copy CSS
    elements.copyBtn.addEventListener('click', () => {
        const css = elements.cssOutput.textContent;
        navigator.clipboard.writeText(css).then(() => {
            elements.copyBtn.textContent = '✓ Copied!';
            elements.copyBtn.classList.add('copied');
            setTimeout(() => {
                elements.copyBtn.textContent = '📋 Copy';
                elements.copyBtn.classList.remove('copied');
            }, 2000);
        });
    });

    // Random gradient
    elements.randomBtn.addEventListener('click', generateRandomGradient);

    // Download
    elements.downloadBtn.addEventListener('click', downloadGradient);
}

// ===== Render Functions =====
function renderColorStops() {
    elements.colorStops.innerHTML = '';
    
    state.colorStops.forEach((stop, index) => {
        const stopEl = document.createElement('div');
        stopEl.className = 'color-stop';
        stopEl.innerHTML = `
            <div class="color-picker-wrapper">
                <input type="color" value="${stop.color}" data-index="${index}">
            </div>
            <input type="text" value="${stop.color}" data-index="${index}" class="color-input">
            <input type="number" value="${stop.position}" min="0" max="100" data-index="${index}" class="position-input">
            <span>%</span>
            <button class="remove-btn" data-index="${index}" ${state.colorStops.length <= 2 ? 'disabled' : ''}>×</button>
        `;
        elements.colorStops.appendChild(stopEl);
    });

    // Attach event listeners to new elements
    elements.colorStops.querySelectorAll('input[type="color"]').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.dataset.index);
            state.colorStops[index].color = e.target.value;
            elements.colorStops.querySelectorAll('.color-input')[index].value = e.target.value;
            updateGradient();
        });
    });

    elements.colorStops.querySelectorAll('.color-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.dataset.index);
            state.colorStops[index].color = e.target.value;
            elements.colorStops.querySelectorAll('input[type="color"]')[index].value = e.target.value;
            updateGradient();
        });
    });

    elements.colorStops.querySelectorAll('.position-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.dataset.index);
            state.colorStops[index].position = parseInt(e.target.value) || 0;
            updateGradient();
        });
    });

    elements.colorStops.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (state.colorStops.length > 2) {
                const index = parseInt(e.target.dataset.index);
                state.colorStops.splice(index, 1);
                renderColorStops();
                updateGradient();
            }
        });
    });
}

function renderPresets() {
    elements.presetsGrid.innerHTML = '';
    
    presets.forEach(preset => {
        const presetEl = document.createElement('div');
        presetEl.className = 'preset-item';
        presetEl.style.background = preset.gradient;
        presetEl.dataset.name = preset.name;
        presetEl.addEventListener('click', () => loadPreset(preset));
        elements.presetsGrid.appendChild(presetEl);
    });
}

// ===== Update Functions =====
function updateAngleIndicator() {
    elements.angleIndicator.style.transform = `translate(-50%, -100%) rotate(${state.angle}deg)`;
}

function updateGradient() {
    const gradientCSS = generateGradientCSS();
    elements.preview.style.background = gradientCSS;
    elements.cssOutput.textContent = `background: ${gradientCSS};`;
}

function generateGradientCSS() {
    const sortedStops = [...state.colorStops].sort((a, b) => a.position - b.position);
    const stopsString = sortedStops.map(s => `${s.color} ${s.position}%`).join(', ');
    
    if (state.type === 'linear') {
        return `linear-gradient(${state.angle}deg, ${stopsString})`;
    } else {
        return `radial-gradient(circle at ${state.radialPosition}, ${stopsString})`;
    }
}

// ===== Preset Functions =====
function loadPreset(preset) {
    state.colorStops = preset.colors.map((color, i) => ({
        color: color,
        position: i === 0 ? 0 : (i === preset.colors.length - 1 ? 100 : Math.round(100 * i / (preset.colors.length - 1)))
    }));
    state.type = 'linear';
    state.angle = 90;
    
    elements.typeBtns.forEach(b => b.classList.remove('active'));
    elements.typeBtns[0].classList.add('active');
    elements.angleControl.classList.remove('hidden');
    elements.radialControl.classList.add('hidden');
    elements.angleSlider.value = 90;
    elements.angleValue.textContent = 90;
    updateAngleIndicator();
    
    renderColorStops();
    updateGradient();
}

// ===== Random Gradient =====
function generateRandomGradient() {
    const numColors = Math.floor(Math.random() * 3) + 2;
    state.colorStops = [];
    
    for (let i = 0; i < numColors; i++) {
        state.colorStops.push({
            color: getRandomColor(),
            position: i === 0 ? 0 : (i === numColors - 1 ? 100 : Math.round(Math.random() * 100))
        });
    }
    
    state.colorStops.sort((a, b) => a.position - b.position);
    state.angle = Math.floor(Math.random() * 360);
    
    elements.angleSlider.value = state.angle;
    elements.angleValue.textContent = state.angle;
    updateAngleIndicator();
    
    renderColorStops();
    updateGradient();
}

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// ===== Download Function =====
function downloadGradient() {
    const canvas = elements.downloadCanvas;
    const ctx = canvas.getContext('2d');
    
    canvas.width = 1920;
    canvas.height = 1080;
    
    const gradientCSS = generateGradientCSS();
    
    let gradient;
    if (state.type === 'linear') {
        const angleRad = (state.angle - 90) * Math.PI / 180;
        const x1 = canvas.width / 2 - Math.cos(angleRad) * canvas.width / 2;
        const y1 = canvas.height / 2 - Math.sin(angleRad) * canvas.height / 2;
        const x2 = canvas.width / 2 + Math.cos(angleRad) * canvas.width / 2;
        const y2 = canvas.height / 2 + Math.sin(angleRad) * canvas.height / 2;
        gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    } else {
        const [xPos, yPos] = state.radialPosition.split(' ');
        const x = xPos === 'left' ? 0 : (xPos === 'right' ? canvas.width : canvas.width / 2);
        const y = yPos === 'top' ? 0 : (yPos === 'bottom' ? canvas.height : canvas.height / 2);
        const radius = Math.max(canvas.width, canvas.height);
        gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    }
    
    const sortedStops = [...state.colorStops].sort((a, b) => a.position - b.position);
    sortedStops.forEach(stop => {
        gradient.addColorStop(stop.position / 100, stop.color);
    });
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const link = document.createElement('a');
    link.download = `gradient-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// ===== Start =====
document.addEventListener('DOMContentLoaded', init);
