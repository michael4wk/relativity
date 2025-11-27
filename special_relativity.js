// 狭义相对论模块
const SR = {
    state: {
        velocity: 0, // v/c
        gamma: 1,
        time: 0,
        running: true,
        currentScene: 'time-dilation'
    },
    
    config: {
        width: 800,
        height: 500,
        c: 100, // 模拟光速 (像素/秒)
        clockHeight: 200
    },

    animationId: null,

    init() {
        if (!this.state.initialized) {
            this.bindEvents();
            this.state.initialized = true;
        }
        this.startLoop();
        this.switchScene(this.state.currentScene);
    },

    bindEvents() {
        const vSlider = document.getElementById('velocity');
        const vDisplay = document.getElementById('velocity-val');
        const gammaDisplay = document.getElementById('gamma-val');

        vSlider.addEventListener('input', (e) => {
            const v = parseFloat(e.target.value);
            this.state.velocity = v;
            vDisplay.textContent = v.toFixed(2);
            
            // 计算 Gamma 因子
            if (v >= 1) this.state.gamma = Infinity;
            else this.state.gamma = 1 / Math.sqrt(1 - v * v);
            
            gammaDisplay.textContent = this.state.gamma.toFixed(3);
        });
    },

    switchScene(sceneName) {
        this.state.currentScene = sceneName;
        this.state.time = 0;
        
        // 清除旧场景
        const sceneLayer = document.getElementById('scene-layer');
        sceneLayer.innerHTML = '';
        
        // 更新说明文字
        this.updateExplanation(sceneName);

        // 初始化场景对象
        if (sceneName === 'time-dilation') {
            this.setupTimeDilation();
        } else if (sceneName === 'length-contraction') {
            this.setupLengthContraction();
        } else if (sceneName === 'simultaneity') {
            this.setupSimultaneity();
        } else if (sceneName === 'minkowski') {
            this.setupMinkowski();
        }
    },

    // startQuiz removed


    updateExplanation(sceneName) {
        const title = document.getElementById('topic-title');
        const content = document.getElementById('topic-content');
        
        if (sceneName === 'time-dilation') {
            title.textContent = '时间膨胀 (钟慢效应)';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> "运动的钟走得慢"。当你看着一个高速运动的时钟时，你会发现它的秒针走动得比你手里的表更慢。</p>
                    
                    <p><strong>为什么会这样？</strong></p>
                    <p>想象一下"光钟"（如演示所示）：光子在两面镜子之间上下反射。
                    <ul>
                        <li><strong>左图（你的视角）：</strong> 钟是静止的，光子只需垂直上下跑，距离很短。</li>
                        <li><strong>右图（你看到的运动钟）：</strong> 钟在向右飞，光子为了追上镜子，必须走斜线。</li>
                    </ul>
                    因为<strong>光速不变</strong>，走斜线距离更长，所以花费的时间也更长！这就是为什么运动的时间"变慢"了。</p>

                    <div class="formula-box">
                        <p>公式：$$ \\Delta t' = \\gamma \\Delta t = \\frac{\\Delta t}{\\sqrt{1 - v^2/c^2}} $$</p>
                        <p><small>其中 $\\gamma$ (洛伦兹因子) 总是大于等于 1，所以运动时间 $\\Delta t'$ 总是大于静止时间 $\\Delta t$。</small></p>
                    </div>

                    <div class="comparison-box">
                        <strong>⚡️ 牛顿 vs 爱因斯坦：</strong> 
                        在牛顿的世界里，时间是绝对的，每个人看时间都一样。但在爱因斯坦的世界里，时间是相对的，取决于你运动得有多快！
                    </div>
                </div>
            `;
        } else if (sceneName === 'length-contraction') {
            title.textContent = '长度收缩 (尺缩效应)';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> "运动的尺子变短了"。物体在运动方向上的长度会收缩。</p>
                    
                    <p><strong>重要细节：</strong></p>
                    <ul>
                        <li>这种收缩<strong>只发生在运动方向上</strong>。垂直于运动方向的高度（比如飞船的高度）是不会变的。</li>
                        <li>这不仅是视觉上的错觉，而是<strong>空间的真实属性</strong>。对于高速运动的物体，空间本身"被压缩"了。</li>
                        <li>对于飞船里的人来说，他觉得自己很正常，但他看外面的宇宙（比如恒星之间的距离），会发现宇宙变"扁"了。</li>
                    </ul>

                    <div class="formula-box">
                        <p>公式：$$ L' = \\frac{L}{\\gamma} = L \\sqrt{1 - v^2/c^2} $$</p>
                        <p><small>当速度 $v$ 接近光速 $c$ 时，长度 $L'$ 会趋近于 0。</small></p>
                    </div>

                    <div class="thought-experiment">
                        <strong>🤔 思考实验：μ子（Muon）之谜</strong><br>
                        μ子是一种不稳定的粒子，寿命极短，按理说飞不了多远就会衰变。但科学家在地面上探测到了来自宇宙的大量μ子。为什么？
                        <ul>
                            <li><strong>我们的视角（时间膨胀）：</strong> μ子飞得太快了，它的时间变慢了，所以它"活"得更久，能飞到地面。</li>
                            <li><strong>μ子的视角（长度收缩）：</strong> 我并没有活得更久，但是大气层对我来说<strong>变薄了</strong>（长度收缩），所以我能在寿命结束前穿过大气层！</li>
                        </ul>
                        <small>两个视角虽然解释不同，但结果是一致的：物理定律在所有参考系中自洽。</small>
                    </div>
                </div>
            `;
        } else if (sceneName === 'simultaneity') {
            title.textContent = '同时性的相对性';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> "同时"不是绝对的。在一个参考系中同时发生的两个事件，在另一个参考系看来可能是有先后的。</p>
                    
                    <p><strong>演示说明：</strong></p>
                    <p>假设飞船正中间有一个光源，向车头和车尾发射光脉冲。</p>
                    <ul>
                        <li><strong>飞船内的人（静止系）：</strong> 光源在中间，光速不变，光当然<strong>同时</strong>到达车头和车尾。</li>
                        <li><strong>你（地面观察者）：</strong> 飞船在向右飞。车尾迎着光跑（路程短），车头背着光跑（路程长）。因为光速不变，光会<strong>先到达车尾，后到达车头</strong>。</li>
                    </ul>

                    <div class="comparison-box">
                        <strong>⚡️ 颠覆常识：</strong> 
                        在我们的日常生活中，光速太快了，这种差异微乎其微。但在宇宙尺度下，"现在的这一刻"对每个人来说都是不一样的。宇宙没有统一的"现在"。
                    </div>
                </div>
            `;
        } else if (sceneName === 'minkowski') {
            title.textContent = '洛伦兹变换 (闵可夫斯基图)';
            content.innerHTML = `
                <div class="explanation-block">
                    <p><strong>核心概念：</strong> 这是一个用来描绘四维时空（3维空间+1维时间）的地图。</p>
                    
                    <p><strong>图解指南：</strong></p>
                    <ul>
                        <li><strong>白色坐标轴 $(t, x)$：</strong> 代表静止观察者的参考系。竖轴是时间，横轴是空间。</li>
                        <li><strong>青色坐标轴 $(t', x')$：</strong> 代表运动者的参考系。</li>
                        <li><strong>黄色虚线（光锥）：</strong> 代表光速运动的轨迹。无论谁看，光速都是一样的（斜率45度）。</li>
                    </ul>
                    
                    <p><strong>神奇的剪刀差：</strong></p>
                    <p>随着速度增加，运动系的 $t'$ 轴和 $x'$ 轴会像剪刀一样向光锥（黄色虚线）靠拢。这直观地展示了时间和空间是如何混合在一起的。</p>

                    <div class="formula-box">
                        <p>洛伦兹变换公式：</p>
                        <p>$$ \\begin{cases} t' = \\gamma(t - vx/c^2) \\\\ x' = \\gamma(x - vt) \\end{cases} $$</p>
                    </div>
                </div>
            `;
        }
        
        // 重新渲染公式
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            MathJax.typesetPromise();
        }
    },

    setupTimeDilation() {
        const sceneLayer = document.getElementById('scene-layer');
        
        // 创建背景网格
        this.createGrid(sceneLayer);

        // 静止光钟 (左)
        const staticClock = document.createElementNS("http://www.w3.org/2000/svg", "g");
        staticClock.setAttribute("transform", "translate(200, 250)");
        staticClock.innerHTML = `
            <text x="0" y="-120" text-anchor="middle" fill="#fff">静止参考系 (v=0)</text>
            <rect x="-20" y="-100" width="40" height="10" fill="#38bdf8" />
            <rect x="-20" y="90" width="40" height="10" fill="#38bdf8" />
            <line x1="-20" y1="-100" x2="-20" y2="100" stroke="#334155" stroke-dasharray="5,5" />
            <line x1="20" y1="-100" x2="20" y2="100" stroke="#334155" stroke-dasharray="5,5" />
            <circle id="photon-static" cx="0" cy="90" r="5" fill="#f472b6" />
        `;
        sceneLayer.appendChild(staticClock);

        // 运动光钟 (右)
        const movingClock = document.createElementNS("http://www.w3.org/2000/svg", "g");
        movingClock.setAttribute("id", "moving-clock-group");
        movingClock.innerHTML = `
            <text x="0" y="-120" text-anchor="middle" fill="#fff">运动参考系 (v)</text>
            <rect x="-20" y="-100" width="40" height="10" fill="#38bdf8" />
            <rect x="-20" y="90" width="40" height="10" fill="#38bdf8" />
            <line x1="-20" y1="-100" x2="-20" y2="100" stroke="#334155" stroke-dasharray="5,5" />
            <line x1="20" y1="-100" x2="20" y2="100" stroke="#334155" stroke-dasharray="5,5" />
            <circle id="photon-moving" cx="0" cy="90" r="5" fill="#f472b6" />
            <!-- 轨迹线 -->
            <path id="photon-path" d="" stroke="#f472b6" stroke-width="1" fill="none" opacity="0.5"/>
        `;
        sceneLayer.appendChild(movingClock);
    },
    
    setupLengthContraction() {
        const sceneLayer = document.getElementById('scene-layer');
        this.createGrid(sceneLayer);
        
        // 静止飞船
        const staticShip = document.createElementNS("http://www.w3.org/2000/svg", "g");
        staticShip.setAttribute("transform", "translate(400, 150)");
        staticShip.innerHTML = `
            <text x="0" y="-40" text-anchor="middle" fill="#fff">静止长度 L₀</text>
            <rect x="-100" y="-20" width="200" height="40" rx="10" fill="#38bdf8" opacity="0.5" />
            <line x1="-100" y1="30" x2="100" y2="30" stroke="#fff" marker-start="url(#arrow)" marker-end="url(#arrow)" />
        `;
        sceneLayer.appendChild(staticShip);
        
        // 运动飞船
        const movingShip = document.createElementNS("http://www.w3.org/2000/svg", "g");
        movingShip.setAttribute("id", "moving-ship-group");
        movingShip.setAttribute("transform", "translate(400, 350)");
        // 初始宽度 200
        movingShip.innerHTML = `
            <text x="0" y="-40" text-anchor="middle" fill="#fff">运动长度 L'</text>
            <rect id="moving-rect" x="-100" y="-20" width="200" height="40" rx="10" fill="#f472b6" />
        `;
        sceneLayer.appendChild(movingShip);
    },
    
    setupSimultaneity() {
         const sceneLayer = document.getElementById('scene-layer');
         // 简化的同时性演示
         const train = document.createElementNS("http://www.w3.org/2000/svg", "g");
         train.setAttribute("id", "simul-train");
         train.setAttribute("transform", "translate(400, 250)");
         train.innerHTML = `
            <rect x="-150" y="-30" width="300" height="60" fill="none" stroke="#fff" />
            <circle cx="0" cy="0" r="5" fill="yellow" /> <!-- 光源 -->
            <circle id="photon-left" cx="0" cy="0" r="3" fill="#f472b6" />
            <circle id="photon-right" cx="0" cy="0" r="3" fill="#f472b6" />
            <rect x="-150" y="-30" width="10" height="60" fill="#38bdf8" /> <!-- 左探测器 -->
            <rect x="140" y="-30" width="10" height="60" fill="#38bdf8" /> <!-- 右探测器 -->
         `;
         sceneLayer.appendChild(train);
    },

    createGrid(layer) {
        // 简单的背景网格
        for (let i = 0; i < 800; i += 50) {
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", i);
            line.setAttribute("y1", 0);
            line.setAttribute("x2", i);
            line.setAttribute("y2", 500);
            line.setAttribute("stroke", "#1e293b");
            layer.appendChild(line);
        }
    },

    startLoop() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        
        let lastTime = performance.now();
        
        const loop = (now) => {
            const dt = (now - lastTime) / 1000; // seconds
            lastTime = now;
            
            if (this.state.running) {
                this.update(dt);
            }
            
            this.animationId = requestAnimationFrame(loop);
        };
        
        requestAnimationFrame(loop);
    },

    update(dt) {
        // 更新全局时间
        this.state.time += dt;
        
        // 更新显示的时间
        const obsTime = document.getElementById('observer-time');
        const movTime = document.getElementById('moving-time');
        if (obsTime) obsTime.textContent = this.state.time.toFixed(2);
        // 运动者时间 = 观察者时间 / gamma
        if (movTime) movTime.textContent = (this.state.time / this.state.gamma).toFixed(2);

        if (this.state.currentScene === 'time-dilation') {
            this.updateTimeDilation(dt);
        } else if (this.state.currentScene === 'length-contraction') {
            this.updateLengthContraction(dt);
        } else if (this.state.currentScene === 'simultaneity') {
            this.updateSimultaneity(dt);
        } else if (this.state.currentScene === 'minkowski') {
            this.updateMinkowski(dt);
        }
    },

    updateTimeDilation(dt) {
        // 1. 静止光钟 (垂直运动)
        // 周期 T0 = 2h / c
        const h = 190; // 上下间距 (approx)
        const T0 = 2 * h / this.config.c; 
        
        const phase = (this.state.time % T0) / T0; // 0..1
        let y;
        if (phase < 0.5) {
            // 向上: -90 -> -100 is top rect y, let's say -90 to 90 range
            // actually coords are -100 rect and 90 rect. light bounces between y=-90 and y=90. dist=180
            // y goes from 90 to -90
            y = 90 - (phase * 2) * 180;
        } else {
            // 向下
            y = -90 + ((phase - 0.5) * 2) * 180;
        }
        
        const pStatic = document.getElementById('photon-static');
        if (pStatic) pStatic.setAttribute('cy', y);

        // 2. 运动光钟
        // 整个光钟向右移动
        const v_px = this.state.velocity * this.config.c; // px/s
        
        // 我们让运动光钟在屏幕中间循环移动，或者相对静止背景移动
        // 为了演示方便，我们让光钟在屏幕中心，但是光子的轨迹显示出它是运动的？
        // 不，通常是光钟在屏幕上移动。
        
        // 让光钟在 400-600 范围内移动，循环
        const cycleWidth = 400;
        const centerX = 600;
        // x = (v * t) % width
        const xOffset = (this.state.velocity * this.state.time * 100) % cycleWidth; 
        // 这里的速度模拟需要调整，为了视觉效果
        
        // 实际上，为了展示钟慢，我们应该显示：
        // 运动光钟的光子完成一个周期的时间更长。
        // T = gamma * T0
        
        const T = this.state.gamma * T0;
        const phaseM = (this.state.time % T) / T;
        let yM;
        if (phaseM < 0.5) {
            yM = 90 - (phaseM * 2) * 180;
        } else {
            yM = -90 + ((phaseM - 0.5) * 2) * 180;
        }
        
        const movingGroup = document.getElementById('moving-clock-group');
        // 让它在屏幕右侧固定位置展示"内部视角"，或者让它实际移动？
        // 题目要求"展示时间膨胀"，最好是并排对比。
        // 如果让它实际移动，很快就会跑出屏幕。
        // 更好的可视化：保持两个光钟在屏幕位置不变，但是右边的光钟代表"在以速度v运动的参考系中的光钟"。
        // 此时，右边光钟里的光子运动速度看起来应该是 c，但是因为它是"运动的"，
        // 我们在屏幕上（静止参考系）看到的应该是光子走斜线。
        
        // 修正方案：
        // 1. 两个光钟都固定在屏幕上。
        // 2. 左边是静止光钟。
        // 3. 右边是运动光钟（我们作为静止观察者看它）。
        // 4. 右边光钟虽然位置固定（为了方便观察），但我们模拟光子走斜线的效果？
        // 不，如果位置固定，光子只能垂直走。
        
        // 再次修正：
        // 让右边的光钟在屏幕上水平移动。当超出边界时重置。
        let groupX = 400 + (this.state.velocity * this.state.time * 50) % 350; // 简单模拟位移
        if (this.state.velocity === 0) groupX = 600;
        
        if (movingGroup) {
             movingGroup.setAttribute("transform", `translate(${groupX}, 250)`);
             const pMoving = document.getElementById('photon-moving');
             if (pMoving) pMoving.setAttribute('cy', yM);
             
             this.updatePhotonPath(groupX, yM);
        }
    },

    updatePhotonPath(x, y) {
        let worldPath = document.getElementById('world-photon-path');
        if (!worldPath) {
            worldPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
            worldPath.setAttribute("id", "world-photon-path");
            worldPath.setAttribute("stroke", "#f472b6");
            worldPath.setAttribute("stroke-width", "2");
            worldPath.setAttribute("fill", "none");
            worldPath.setAttribute("opacity", "0.5");
            document.getElementById('scene-layer').appendChild(worldPath);
        }
        
        const worldX = x; 
        const worldY = 250 + y;
        
        if (!this.pathPoints) this.pathPoints = [];
        
        if (this.state.time < 0.1 || (this.pathPoints.length > 0 && Math.abs(this.pathPoints[this.pathPoints.length-1].x - worldX) > 50)) {
            this.pathPoints = [];
        }
        
        this.pathPoints.push({x: worldX, y: worldY});
        
        if (this.pathPoints.length > 100) this.pathPoints.shift();
        
        if (this.pathPoints.length > 1) {
            const d = `M ${this.pathPoints[0].x} ${this.pathPoints[0].y} ` + 
                      this.pathPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
            worldPath.setAttribute("d", d);
        } else {
            worldPath.setAttribute("d", "");
        }
    },
    
    updateLengthContraction(dt) {
        const movingShip = document.getElementById('moving-ship-group');
        const movingRect = document.getElementById('moving-rect');
        
        if (movingShip && movingRect) {
            // 更新位置
            let x = 400 + (this.state.velocity * this.state.time * 100) % 400;
            if (this.state.velocity === 0) x = 400;
            
            movingShip.setAttribute("transform", `translate(${x}, 350)`);
            
            // 更新宽度 (L = L0 / gamma)
            const L0 = 200;
            const L = L0 / this.state.gamma;
            
            movingRect.setAttribute("width", L);
            movingRect.setAttribute("x", -L/2); // 保持居中
        }
    },
    
    updateSimultaneity(dt) {
        const train = document.getElementById('simul-train');
        const pLeft = document.getElementById('photon-left');
        const pRight = document.getElementById('photon-right');
        
        // 火车向右运动
        let trainX = 200 + (this.state.velocity * this.state.time * 50) % 500;
        if (this.state.velocity === 0) trainX = 400;
        train.setAttribute("transform", `translate(${trainX}, 250)`);
        
        // 光子运动
        // 在静止参考系（屏幕）看：
        // 向右光子速度: c
        // 向左光子速度: -c
        // 火车速度: v
        // 墙壁位置: +/- L/2 + v*t
        
        // 为了循环演示，我们每隔一段时间重置光子
        const cycle = 4; // seconds
        const t = this.state.time % cycle;
        
        if (t > 3) {
            // reset phase
            pLeft.setAttribute("opacity", 0);
            pRight.setAttribute("opacity", 0);
        } else {
            pLeft.setAttribute("opacity", 1);
            pRight.setAttribute("opacity", 1);
            
            // 光子位置 (相对于火车中心初始位置)
            // c = 100 px/s
            // relative to train center at time of emission (t=0 for emission)
            // emission happens at trainX_emission.
            // Let's simplify: emission happens at local train time 0.
            
            const dist = this.config.c * t;
            
            // 左光子位置 (relative to train center group? No, group is moving)
            // If we draw photons inside the group, they move with group velocity AUTOMATICALLY.
            // So we need to subtract v from their speed if we want them to move at c relative to screen?
            // Wait. SVG group transform applies to children.
            // If group moves at v, and child moves at u_prime, total speed is v + u_prime (Galilean)
            // But light speed must be c in static frame.
            // So speed of light to right = c. Train speed = v.
            // Relative speed inside SVG group = c - v.
            
            // Right photon pos (in group coords): (c - v) * t
            const posRight = (this.config.c - this.state.velocity * this.config.c) * t;
            
            // Left photon pos (in group coords): (-c - v) * t  => -(c+v)*t
            // Speed to left is -c. Train is v.
            // Relative speed = -c - v
            const posLeft = -(this.config.c + this.state.velocity * this.config.c) * t;
            
            pRight.setAttribute("cx", posRight);
            pLeft.setAttribute("cx", posLeft);
            
            // 碰撞检测
            // Wall is at +/- 145 (approx 150 - 5)
            if (posRight >= 145) pRight.setAttribute("opacity", 0); // hit
            if (posLeft <= -145) pLeft.setAttribute("opacity", 0); // hit
        }
    },

    setupMinkowski() {
        const sceneLayer = document.getElementById('scene-layer');
        const cx = 400;
        const cy = 250;
        
        // 背景: 黑色
        
        // 1. 静止参考系网格 (灰色)
        // 纵向线
        for (let i = -8; i <= 8; i++) {
            const x = cx + i * 50;
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", x);
            line.setAttribute("y1", 0);
            line.setAttribute("x2", x);
            line.setAttribute("y2", 500);
            line.setAttribute("stroke", "#334155");
            line.setAttribute("stroke-width", "1");
            if (i === 0) { // t轴
                line.setAttribute("stroke", "#fff");
                line.setAttribute("stroke-width", "2");
            }
            sceneLayer.appendChild(line);
        }
        // 横向线
        for (let i = -5; i <= 5; i++) {
            const y = cy - i * 50;
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", 0);
            line.setAttribute("y1", y);
            line.setAttribute("x2", 800);
            line.setAttribute("y2", y);
            line.setAttribute("stroke", "#334155");
            line.setAttribute("stroke-width", "1");
            if (i === 0) { // x轴
                line.setAttribute("stroke", "#fff");
                line.setAttribute("stroke-width", "2");
            }
            sceneLayer.appendChild(line);
        }

        // 标签
        const tLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        tLabel.setAttribute("x", cx + 10);
        tLabel.setAttribute("y", 20);
        tLabel.setAttribute("fill", "#fff");
        tLabel.textContent = "ct (t)";
        sceneLayer.appendChild(tLabel);

        const xLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        xLabel.setAttribute("x", 780);
        xLabel.setAttribute("y", cy - 10);
        xLabel.setAttribute("fill", "#fff");
        xLabel.textContent = "x";
        sceneLayer.appendChild(xLabel);

        // 2. 光锥 (黄色虚线) y = x, y = -x
        // y = cy - (x - cx) => x + y = cx + cy
        // y = cy + (x - cx) => y - x = cy - cx
        const lightCone1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        lightCone1.setAttribute("x1", 0);
        lightCone1.setAttribute("y1", cy + cx); // x=0, y=cy+cx (if visible)
        lightCone1.setAttribute("x2", 800);
        lightCone1.setAttribute("y2", cy - (800 - cx)); 
        lightCone1.setAttribute("stroke", "#facc15");
        lightCone1.setAttribute("stroke-dasharray", "5,5");
        sceneLayer.appendChild(lightCone1);

        const lightCone2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        lightCone2.setAttribute("x1", 0);
        lightCone2.setAttribute("y1", cy - cx); 
        lightCone2.setAttribute("x2", 800);
        lightCone2.setAttribute("y2", cy + (800 - cx));
        lightCone2.setAttribute("stroke", "#facc15");
        lightCone2.setAttribute("stroke-dasharray", "5,5");
        sceneLayer.appendChild(lightCone2);

        // 3. 运动参考系轴 (青色)
        // t' axis
        const tPrime = document.createElementNS("http://www.w3.org/2000/svg", "line");
        tPrime.setAttribute("id", "minkowski-t-prime");
        tPrime.setAttribute("stroke", "#22d3ee");
        tPrime.setAttribute("stroke-width", "2");
        sceneLayer.appendChild(tPrime);
        
        // x' axis
        const xPrime = document.createElementNS("http://www.w3.org/2000/svg", "line");
        xPrime.setAttribute("id", "minkowski-x-prime");
        xPrime.setAttribute("stroke", "#22d3ee");
        xPrime.setAttribute("stroke-width", "2");
        sceneLayer.appendChild(xPrime);

        // 运动系标签
        const tPrimeLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        tPrimeLabel.setAttribute("id", "label-t-prime");
        tPrimeLabel.setAttribute("fill", "#22d3ee");
        tPrimeLabel.textContent = "ct'";
        sceneLayer.appendChild(tPrimeLabel);

        const xPrimeLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        xPrimeLabel.setAttribute("id", "label-x-prime");
        xPrimeLabel.setAttribute("fill", "#22d3ee");
        xPrimeLabel.textContent = "x'";
        sceneLayer.appendChild(xPrimeLabel);

        // 4. 双曲线 (不变间隔) s^2 = 1, -1
        // x^2 - t^2 = 1 (space-like) -> x = +/- sqrt(1 + t^2)
        // t^2 - x^2 = 1 (time-like)  -> t = +/- sqrt(1 + x^2)
        // 绘制几条简化的双曲线作为参考
        this.drawHyperbola(sceneLayer, cx, cy, 100, true); // time-like
        this.drawHyperbola(sceneLayer, cx, cy, 200, true);
        this.drawHyperbola(sceneLayer, cx, cy, 100, false); // space-like
        this.drawHyperbola(sceneLayer, cx, cy, 200, false);
        
        // 初始更新
        this.updateMinkowski(0);
    },

    drawHyperbola(layer, cx, cy, scale, timeLike) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        let d = "";
        // draw from -2 to 2 range
        const step = 0.1;
        const range = 3;
        
        if (timeLike) {
            // t = sqrt(scale^2 + x^2)
            // Screen Y = cy - t
            // Screen X = cx + x
            for (let i = -range; i <= range; i+=step) {
                const x = i * scale; // geometric x
                const t = Math.sqrt(scale*scale + x*x);
                const screenX = cx + x;
                const screenY = cy - t;
                if (i === -range) d += `M ${screenX} ${screenY} `;
                else d += `L ${screenX} ${screenY} `;
            }
        } else {
            // x = sqrt(scale^2 + t^2)
            for (let i = -range; i <= range; i+=step) {
                const t = i * scale;
                const x = Math.sqrt(scale*scale + t*t);
                const screenX = cx + x;
                const screenY = cy - t;
                if (i === -range) d += `M ${screenX} ${screenY} `;
                else d += `L ${screenX} ${screenY} `;
            }
        }
        
        path.setAttribute("d", d);
        path.setAttribute("stroke", "#94a3b8");
        path.setAttribute("stroke-width", "1");
        path.setAttribute("fill", "none");
        path.setAttribute("opacity", "0.3");
        layer.appendChild(path);
    },

    updateMinkowski(dt) {
        const cx = 400;
        const cy = 250;
        const v = this.state.velocity;
        
        const tPrime = document.getElementById('minkowski-t-prime');
        const xPrime = document.getElementById('minkowski-x-prime');
        const tLabel = document.getElementById('label-t-prime');
        const xLabel = document.getElementById('label-x-prime');
        
        if (!tPrime || !xPrime) return;
        
        // t' axis: X = cx + v * (cy - Y)  => (cy - Y) = (X - cx) / v
        // Let's iterate Y from 0 to 500
        // Point 1: y=0, x = cx + v * 250
        // Point 2: y=500, x = cx + v * (-250)
        
        tPrime.setAttribute("x1", cx + v * 250);
        tPrime.setAttribute("y1", 0);
        tPrime.setAttribute("x2", cx - v * 250);
        tPrime.setAttribute("y2", 500);
        
        // x' axis: Y = cy - v * (X - cx)
        // Point 1: x=0, y = cy - v * (-400) = cy + 400v
        // Point 2: x=800, y = cy - v * (400) = cy - 400v
        
        xPrime.setAttribute("x1", 0);
        xPrime.setAttribute("y1", cy + v * 400);
        xPrime.setAttribute("x2", 800);
        xPrime.setAttribute("y2", cy - v * 400);

        // Update labels
        tLabel.setAttribute("x", cx + v * 230 + 10);
        tLabel.setAttribute("y", 20);
        
        xLabel.setAttribute("x", 780);
        xLabel.setAttribute("y", cy - v * 380 - 10);
    }
};
