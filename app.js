// 主应用程序逻辑
document.addEventListener('DOMContentLoaded', () => {
    const navBtns = document.querySelectorAll('.nav-btn');
    const srControls = document.getElementById('special-controls');
    const grControls = document.getElementById('general-controls');
    
    // 当前激活的模块
    let currentModule = 'special'; // 'special' or 'general'

    // 初始化
    init();

    function init() {
        setupNavigation();
        setupSceneSelectors();
        
        // 默认加载狭义相对论
        if (typeof SR !== 'undefined') {
            SR.init();
        }
    }

    function setupNavigation() {
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 更新按钮状态
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const module = btn.dataset.module;
                switchModule(module);
            });
        });
    }

    function switchModule(module) {
        currentModule = module;

        // 清空画布
        const svg = document.getElementById('main-canvas');
        const sceneLayer = document.getElementById('scene-layer');
        const uiLayer = document.getElementById('ui-layer');
        sceneLayer.innerHTML = '';
        uiLayer.innerHTML = '';

        // 切换控制面板
        if (module === 'special') {
            srControls.classList.remove('hidden');
            grControls.classList.add('hidden');
            if (typeof SR !== 'undefined') {
                SR.init();
                // 确保场景被重新渲染
                if (SR.state.currentScene) SR.switchScene(SR.state.currentScene);
            }
        } else {
            srControls.classList.add('hidden');
            grControls.classList.remove('hidden');
            if (typeof GR !== 'undefined') {
                GR.init();
                // 修复黑屏问题：切换模块时立即渲染当前场景
                if (GR.state.currentScene) GR.switchScene(GR.state.currentScene);
            }
        }
    }

    function setupSceneSelectors() {
        const srSelect = document.getElementById('sr-scene-select');
        const grSelect = document.getElementById('gr-scene-select');

        srSelect.addEventListener('change', (e) => {
            if (typeof SR !== 'undefined') SR.switchScene(e.target.value);
        });

        grSelect.addEventListener('change', (e) => {
            if (typeof GR !== 'undefined') GR.switchScene(e.target.value);
        });
    }
});
