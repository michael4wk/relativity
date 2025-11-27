// 广义相对论模块
const GR = {
    state: {
        gravity: 50, // 0-100
        time: 0,
        running: true,
        currentScene: 'spacetime-curvature',
        centerX: 400,
        centerY: 250,
        isDragging: false,
        lastMouseX: 0,
        lastMouseY: 0
    },

    animationId: null,

    init() {
        if (!this.state.initialized) {
            this.bindEvents();
            this.state.initialized = true;
        }
        this.switchScene(this.state.currentScene);
    },

    bindEvents() {
        const gSlider = document.getElementById('gravity');
        const gDisplay = document.getElementById('gravity-val');
        const svg = document.getElementById('main-canvas');

        gSlider.addEventListener('input', (e) => {
            const g = parseInt(e.target.value);
            this.state.gravity = g;
            
            let label = '中';
            if (g < 30) label = '弱';
            else if (g > 70) label = '强';
            gDisplay.textContent = label;
        });

        // 拖拽交互
        svg.addEventListener('mousedown', (e) => {
            if (this.state.currentScene !== 'spacetime-curvature' && this.state.currentScene !== 'gravitational-lensing') return;
            this.state.isDragging = true;
            this.state.lastMouseX = e.clientX;
            this.state.lastMouseY = e.clientY;
            svg.style.cursor = 'grabbing';
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.state.isDragging) return;
            const dx = e.clientX - this.state.lastMouseX;
            const dy = e.clientY - this.state.lastMouseY;
            
            this.state.centerX += dx;
            this.state.centerY += dy;
            
            this.state.lastMouseX = e.clientX;
            this.state.lastMouseY = e.clientY;
            
            // 立即重绘
            if (this.state.currentScene === 'spacetime-curvature') {
                this.drawCurvedGrid();
            }
        });

        window.addEventListener('mouseup', () => {
            this.state.isDragging = false;
            svg.style.cursor = 'default';
        });
    },

    switchScene(sceneName) {
        this.state.currentScene = sceneName;
        this.state.time = 0;
        this.state.centerX = 400;
        this.state.centerY = 250;
        
        // 清除旧场景
        const sceneLayer = document.getElementById('scene-layer');
        sceneLayer.innerHTML = '';
        
        this.updateExplanation(sceneName);

        if (sceneName === 'spacetime-curvature') {
            this.setupCurvature();
        } else if (sceneName === 'gravitational-lensing') {
            this.setupLensing();
        }
        
        this.startLoop();
    },

    updateExplanation(sceneName) {
        const title = document.getElementById('topic-title');
        const content = document.getElementById('topic-content');
        
        if (sceneName === 'spacetime-curvature') {
            title.textContent = '时空弯曲 (Spacetime Curvature)';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> "物质告诉时空如何弯曲，时空告诉物质如何运动"（惠勒）。</p>
                    
                    <p><strong>通俗解释：</strong></p>
                    <p>想象一张蹦床（代表时空），中间放一个沉重的保龄球（代表太阳），蹦床就会凹陷下去。如果你在蹦床上扔一个小弹珠（代表地球），它不会走直线，而是会沿着凹陷的弧度绕圈运动。</p>
                    <p>这就是<strong>引力的本质</strong>：不是一种看不见的拉力，而是<strong>弯曲时空的几何效应</strong>。</p>

                    <div class="comparison-box">
                        <strong>⚡️ 牛顿 vs 爱因斯坦：</strong> 
                        牛顿认为引力是物体之间的"超距作用力"（像隐形的绳子）。爱因斯坦则证明了引力其实是时空本身的弯曲。
                    </div>
                    
                    <div class="interaction-tip">
                        💡 <strong>试一试：</strong> 拖动演示中的网格中心，感受时空是如何随着质量移动而变形的！
                    </div>
                </div>
            `;
        } else if (sceneName === 'gravitational-lensing') {
            title.textContent = '引力透镜 (Gravitational Lensing)';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> "光线也会拐弯"。当光线经过大质量天体附近时，受弯曲时空影响，路径会发生偏折。</p>
                    
                    <p><strong>天文奇观：</strong></p>
                    <ul>
                        <li><strong>放大镜效应：</strong> 前方的星系（透镜）像一个巨大的放大镜，把后方遥远星系的光汇聚起来，让我们能看到原本看不见的深空天体。</li>
                        <li><strong>爱因斯坦环：</strong> 如果排列得非常完美，后方星系的光会被拉成一个完整的光环。</li>
                    </ul>

                    <div class="formula-box">
                        <p>偏折角公式（近似）：$$ \\alpha = \\frac{4GM}{c^2 r} $$</p>
                        <p><small>这个角度比牛顿理论预测的数值刚好大一倍，这是广义相对论最著名的实验验证之一（1919年日全食观测）。</small></p>
                    </div>
                </div>
            `;
        }
       // 重新渲染公式
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise();
        }
    },

    // startQuiz removed


    setupCurvature() {
        const sceneLayer = document.getElementById('scene-layer');
        
        // 中心天体
        const mass = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        mass.setAttribute("cx", 400);
        mass.setAttribute("cy", 250);
        mass.setAttribute("r", 30);
        mass.setAttribute("fill", "#facc15");
        mass.setAttribute("id", "gr-mass");
        
        // 网格组
        const gridGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        gridGroup.setAttribute("id", "curvature-grid");
        
        sceneLayer.appendChild(gridGroup);
        sceneLayer.appendChild(mass);
        
        this.drawCurvedGrid();
    },
    
    setupLensing() {
        const sceneLayer = document.getElementById('scene-layer');
        
        // 观察者（左）
        const observer = document.createElementNS("http://www.w3.org/2000/svg", "g");
        observer.setAttribute("transform", "translate(50, 250)");
        observer.innerHTML = `
            <circle r="10" fill="#38bdf8" />
            <text y="25" text-anchor="middle" fill="#fff" font-size="12">地球</text>
        `;
        sceneLayer.appendChild(observer);
        
        // 透镜天体（中）
        const lens = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        lens.setAttribute("cx", 400);
        lens.setAttribute("cy", 250);
        lens.setAttribute("r", 40); // 基础半径
        lens.setAttribute("fill", "#facc15");
        lens.setAttribute("id", "gr-lens");
        sceneLayer.appendChild(lens);
        
        // 光源天体（右）
        const source = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        source.setAttribute("cx", 750);
        source.setAttribute("cy", 250);
        source.setAttribute("r", 15);
        source.setAttribute("fill", "#f472b6");
        sceneLayer.appendChild(source);
        
        // 光线路径组
        const rays = document.createElementNS("http://www.w3.org/2000/svg", "g");
        rays.setAttribute("id", "light-rays");
        sceneLayer.appendChild(rays);
    },

    startLoop() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        
        let lastTime = performance.now();
        
        const loop = (now) => {
            const dt = (now - lastTime) / 1000;
            lastTime = now;
            
            if (this.state.running) {
                this.update(dt);
            }
            
            this.animationId = requestAnimationFrame(loop);
        };
        
        requestAnimationFrame(loop);
    },

    update(dt) {
        this.state.time += dt;
        
        if (this.state.currentScene === 'spacetime-curvature') {
            this.updateCurvature(dt);
        } else if (this.state.currentScene === 'gravitational-lensing') {
            this.updateLensing(dt);
        }
    },

    drawCurvedGrid() {
        const gridGroup = document.getElementById('curvature-grid');
        if (!gridGroup) return;
        
        gridGroup.innerHTML = '';
        
        const cx = this.state.centerX;
        const cy = this.state.centerY;
        const G = this.state.gravity * 50; // 强度系数
        
        // 更新质量位置
        const mass = document.getElementById('gr-mass');
        if (mass) {
            mass.setAttribute("cx", cx);
            mass.setAttribute("cy", cy);
        }
        
        // 绘制垂直线
        for (let x = 0; x <= 800; x += 40) {
            let d = `M ${x} 0`;
            for (let y = 0; y <= 500; y += 10) {
                const {dx, dy} = this.getDistortion(x, y, cx, cy, G);
                d += ` L ${x + dx} ${y + dy}`;
            }
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", d);
            path.setAttribute("stroke", "#334155");
            path.setAttribute("fill", "none");
            gridGroup.appendChild(path);
        }
        
        // 绘制水平线
        for (let y = 0; y <= 500; y += 40) {
            let d = `M 0 ${y}`;
            for (let x = 0; x <= 800; x += 10) {
                const {dx, dy} = this.getDistortion(x, y, cx, cy, G);
                d += ` L ${x + dx} ${y + dy}`;
            }
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", d);
            path.setAttribute("stroke", "#334155");
            path.setAttribute("fill", "none");
            gridGroup.appendChild(path);
        }
    },
    
    getDistortion(x, y, cx, cy, G) {
        const dx = x - cx;
        const dy = y - cy;
        const distSq = dx*dx + dy*dy;
        const dist = Math.sqrt(distSq);
        
        // 简单的模拟公式：越近吸得越厉害
        // shift towards center
        if (dist < 10) return {dx:0, dy:0}; // 避免奇点
        
        const factor = G / (dist + 50); // 衰减函数
        
        const shiftX = -(dx / dist) * factor;
        const shiftY = -(dy / dist) * factor;
        
        return {dx: shiftX, dy: shiftY};
    },

    updateCurvature(dt) {
        // 动态更新网格（如果重力改变）
        // 也可以让中心天体脉动
        const mass = document.getElementById('gr-mass');
        const r = 30 + Math.sin(this.state.time * 2) * 2;
        mass.setAttribute("r", r);
        
        // 如果重力变化了，重新画网格（这里为了性能，假设每一帧都画可能太重，仅当交互时画更好）
        // 实际上可以做成每一帧微调，或者监听slider事件。
        // 这里为了简单，我们在slider事件里没调用重绘，所以这里每一帧重绘一下，或者检查dirty flag
        this.drawCurvedGrid(); 
    },
    
    updateLensing(dt) {
        const raysGroup = document.getElementById('light-rays');
        raysGroup.innerHTML = '';
        
        const cx = this.state.centerX;
        const cy = this.state.centerY;
        const G = this.state.gravity;
        
        // 更新透镜位置和大小
        const lens = document.getElementById('gr-lens');
        if (lens) {
            lens.setAttribute("cx", cx);
            lens.setAttribute("cy", cy);
            lens.setAttribute("r", 20 + G * 0.3);
        }

        // 模拟几条光线
        const numRays = 7;
        const sourceY = 250;
        
        for (let i = 0; i < numRays; i++) {
            // 光线从右向左发射
            const startY = sourceY + (i - Math.floor(numRays/2)) * 30; // 分散发射
            
            // 贝塞尔曲线模拟弯曲
            // M 750 startY
            // Q cx (cy + offset) 50 250
            
            // 偏移量取决于引力和距离中心的距离
            const distY = startY - cy;
            const sign = Math.sign(distY);
            const deflection = (G * 5000) / (Math.abs(distY) + 10); // 越近偏折越大
            
            const midX = cx; // 控制点X坐标跟随透镜
            const midY = startY - sign * deflection / 50; // 控制点向中心拉
            
            // 终点：如果偏折太大，汇聚到观察者；否则发散
            // 这是一个演示，我们让光线经过透镜后汇聚向左边的观察者 (50, 250)
            
            // 实际上引力透镜是：光线弯曲，观察者看到虚像。
            // 我们画出光线的弯曲路径。
            
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            
            // 简单模拟：光线在经过透镜附近时弯曲
            // 使用三次贝塞尔曲线
            // Start: 750, startY
            // End: 50, 250 (focus) ? No, only specific rays hit the eye.
            // Let's just draw rays bending.
            
            // Control point 1
            const cp1x = (750 + cx) / 2;
            const cp1y = startY;
            
            // Control point 2 (near lens) - pulled in
            const pull = G / 100 * 150; // max pull
            const cp2x = cx;
            const cp2y = startY - (distY === 0 ? 0 : (distY / Math.abs(distY)) * pull / (Math.abs(distY)*0.05 + 1));
            
            // End point (screen left)
            const endX = 0;
            const endY = startY + (startY - cp2y) * 2; // 继续发散或汇聚
            
            const d = `M 750 ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
            
            path.setAttribute("d", d);
            path.setAttribute("stroke", "#f472b6");
            path.setAttribute("stroke-width", "2");
            path.setAttribute("fill", "none");
            path.setAttribute("opacity", "0.6");
            
            raysGroup.appendChild(path);
        }
    }
};
