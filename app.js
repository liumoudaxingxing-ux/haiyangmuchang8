// app.js - 应用逻辑

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    initScrollAnimations(); // 初始化滚动动画系统
    initParticles();
    initHeroTitle();
    initNavbar();
    updateStats();
    loadChinaMap();
    renderAllCharts();
    renderInsights();
    renderBatchCards();
    renderDataTable();
    setupFilters();
    setupMobileMenu();
}

// ==================== 高级滚动动画系统 ====================
function initScrollAnimations() {
    // 创建滚动进度指示器
    createScrollProgress();

    // 初始化 Intersection Observer
    initScrollReveal();

    // 初始化视差滚动
    initParallax();

    // 初始化卡片入场动画
    initCardAnimations();

    // 初始化光晕跟踪效果
    initGlowTracking();

    // 初始化磁性悬停效果
    initMagneticHover();
}

// 滚动进度指示器
function createScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.prepend(progressBar);

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });
}

// Intersection Observer 滚动显示
function initScrollReveal() {
    // 为各个部分添加滚动动画类
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        const header = section.querySelector('.text-center');
        if (header) {
            header.classList.add('scroll-reveal');
        }
    });

    // 为统计卡片添加动画
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.classList.add('scroll-reveal-scale', `reveal-delay-${index + 1}`);
    });

    // 为图表卡片添加动画
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        if (index % 2 === 0) {
            card.classList.add('scroll-reveal-left');
        } else {
            card.classList.add('scroll-reveal-right');
        }
        card.classList.add(`reveal-delay-${(index % 3) + 1}`);
    });

    // 为洞察卡片添加动画
    const insightCards = document.querySelectorAll('.insight-card');
    insightCards.forEach((card, index) => {
        card.classList.add('scroll-reveal', `reveal-delay-${index + 1}`);
    });

    // 为批次卡片添加动画
    const batchCards = document.querySelectorAll('.batch-card');
    batchCards.forEach((card, index) => {
        card.classList.add('scroll-reveal-rotate', `reveal-delay-${(index % 4) + 1}`);
    });

    // 创建 Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // 可选：停止观察已显示的元素
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // 观察所有需要动画的元素
    const animatedElements = document.querySelectorAll(
        '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale, .scroll-reveal-rotate'
    );
    animatedElements.forEach(el => observer.observe(el));
}

// 视差滚动效果
function initParallax() {
    const heroSection = document.getElementById('hero');
    const particlesCanvas = document.getElementById('particles-canvas');

    if (!heroSection || !particlesCanvas) return;

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroHeight = heroSection.offsetHeight;

        // 只在 Hero 区域可见时应用视差
        if (scrolled < heroHeight) {
            const parallaxSpeed = 0.5;
            particlesCanvas.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
        }
    });

    // 为其他元素添加视差
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    parallaxElements.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.3;
        el.classList.add('parallax-element');

        window.addEventListener('scroll', () => {
            const rect = el.getBoundingClientRect();
            const scrolled = window.scrollY;
            const offset = scrolled * speed;
            el.style.transform = `translateY(${offset}px)`;
        });
    });
}

// 卡片入场动画
function initCardAnimations() {
    const cards = document.querySelectorAll('.card');

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('entered');
            }
        });
    }, {
        threshold: 0.2
    });

    cards.forEach(card => {
        card.classList.add('card-enter');
        cardObserver.observe(card);
    });
}

// 光晕跟踪效果
function initGlowTracking() {
    const glowElements = document.querySelectorAll('.glow-tracking');

    glowElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            el.style.setProperty('--mouse-x', x + '%');
            el.style.setProperty('--mouse-y', y + '%');
        });
    });
}

// 磁性悬停效果
function initMagneticHover() {
    const magneticElements = document.querySelectorAll('.magnetic-hover');

    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = 'translate(0, 0)';
        });
    });
}

// 数字滚动动画增强版
function animateNumberAdvanced(id, target, options = {}) {
    const el = document.getElementById(id);
    if (!el) return;

    const {
        duration = 2000,
        startDelay = 0,
        useEasing = true,
        separator = ','
    } = options;

    const startTime = performance.now() + startDelay;
    const startValue = 0;

    function update(currentTime) {
        if (currentTime < startTime) {
            requestAnimationFrame(update);
            return;
        }

        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // 使用缓动函数
        let easedProgress = progress;
        if (useEasing) {
            // easeOutExpo 缓动
            easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        }

        const currentValue = Math.floor(startValue + (target - startValue) * easedProgress);

        // 格式化数字
        el.textContent = currentValue.toLocaleString('zh-CN', {
            maximumFractionDigits: 0
        });

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    // 使用 IntersectionObserver 延迟到可见时播放
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            requestAnimationFrame(update);
            observer.disconnect();
        }
    }, { threshold: 0.5 });

    observer.observe(el);
}

// ==================== 粒子背景 ====================
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const count = 100;
    const SPAWN_INTERVAL = 60; // 每60ms生成一个粒子
    const FADE_IN_DURATION = 2000; // 淡入持续时间ms
    const mouse = { x: -1000, y: -1000, active: false };
    const MOUSE_RADIUS = 180;
    const ATTRACT_STRENGTH = 0.02;
    let spawned = 0;
    let lastSpawnTime = 0;

    // 鼠标追踪
    canvas.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
    });
    canvas.addEventListener('mouseleave', () => { mouse.active = false; });

    function createParticle() {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 0.3 + 0.05;
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 2 + 0.5,
            baseOpacity: Math.random() * 0.35 + 0.1,
            opacity: 0,
            spawnTime: performance.now(),
            alive: true
        };
    }

    function draw(now) {
        // 逐渐生成粒子
        if (spawned < count && now - lastSpawnTime > SPAWN_INTERVAL) {
            particles.push(createParticle());
            spawned++;
            lastSpawnTime = now;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 鼠标光晕
        if (mouse.active) {
            const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, MOUSE_RADIUS);
            grad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
            grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.03)');
            grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, MOUSE_RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
        }

        particles.forEach(p => {
            // 淡入效果
            const age = now - p.spawnTime;
            const fadeIn = Math.min(age / FADE_IN_DURATION, 1);
            const targetOpacity = p.baseOpacity * fadeIn;

            // 鼠标吸引力
            if (mouse.active) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < MOUSE_RADIUS && dist > 1) {
                    const force = (1 - dist / MOUSE_RADIUS) * ATTRACT_STRENGTH;
                    p.vx += (dx / dist) * force;
                    p.vy += (dy / dist) * force;
                    p.opacity = targetOpacity + (1 - dist / MOUSE_RADIUS) * 0.4 * fadeIn;
                } else {
                    p.opacity += (targetOpacity - p.opacity) * 0.05;
                }
            } else {
                p.opacity += (targetOpacity - p.opacity) * 0.05;
            }

            // 速度衰减
            p.vx *= 0.99;
            p.vy *= 0.99;

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;

            if (p.opacity > 0.01) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(34, 211, 238, ${p.opacity})`;
                ctx.fill();
            }
        });

        // 粒子间连线
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(34, 211, 238, ${0.05 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        // 鼠标与粒子连线
        if (mouse.active) {
            particles.forEach(p => {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < MOUSE_RADIUS) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    const alpha = 0.15 * (1 - dist / MOUSE_RADIUS);
                    ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            });
        }

        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
}

// ==================== 标题鼠标交互 ====================
function initHeroTitle() {
    const title = document.getElementById('hero-title');
    if (!title) return;

    const MAX_TILT = 8;
    const MAX_SHIFT = 30;

    title.style.transition = 'transform 0.1s ease-out';
    title.style.transformStyle = 'preserve-3d';
    title.style.perspective = '800px';

    document.addEventListener('mousemove', e => {
        const rect = title.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = (e.clientX - cx) / (window.innerWidth / 2);
        const dy = (e.clientY - cy) / (window.innerHeight / 2);

        const tiltX = -dy * MAX_TILT;
        const tiltY = dx * MAX_TILT;

        const lightX = 50 + dx * MAX_SHIFT;
        const lightY = 50 + dy * MAX_SHIFT;

        title.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

        // 增强亮度的渐变
        title.style.background = `linear-gradient(
            ${135 + dx * 30}deg,
            #ffffff 0%,
            #e0f7ff ${lightX - 20}%,
            #22d3ee ${lightX}%,
            #ffffff ${lightX + 20}%,
            #a5f3fc 80%,
            #ffffff 100%
        )`;
        title.style.webkitBackgroundClip = 'text';
        title.style.backgroundClip = 'text';

        // 增强发光效果
        const glowIntensity = 0.4 + Math.abs(dx) * 0.3;
        title.style.filter = `
            drop-shadow(${dx * 4}px ${dy * 4}px 8px rgba(34,211,238,${glowIntensity}))
            drop-shadow(${dx * 2}px ${dy * 2}px 20px rgba(34,211,238,${glowIntensity * 0.6}))
            drop-shadow(0 0 40px rgba(34,211,238,${glowIntensity * 0.3}))
        `;
    });

    // 鼠标离开页面时恢复
    document.addEventListener('mouseleave', () => {
        title.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
        title.style.filter = `
            drop-shadow(0 0 20px rgba(34, 211, 238, 0.4))
            drop-shadow(0 0 40px rgba(34, 211, 238, 0.2))
            drop-shadow(0 0 80px rgba(34, 211, 238, 0.1))
        `;
    });
}

// ==================== 导航栏 ====================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // 滚动效果
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // 高亮当前section
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 100;
            if (window.scrollY >= top) {
                current = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === current) {
                link.classList.add('active');
            }
        });
    });
}

// ==================== 移动端菜单 ====================
function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
        menu.classList.toggle('hidden');
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.add('hidden');
        });
    });
}

// ==================== 统计数字 ====================
function updateStats() {
    const stats = calcStats();

    animateNumber('stat-total', stats.total);
    animateNumber('stat-provinces', Object.keys(stats.provinceStats).length);
    animateNumber('stat-batches', stats.batchCount);
    animateNumber('stat-area', stats.totalArea);
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;

    const duration = 1500;
    const start = Date.now();

    function update() {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutQuart
        const ease = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(ease * target);

        el.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target.toLocaleString();
        }
    }

    // 使用 IntersectionObserver 延迟到可见时播放
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            update();
            observer.disconnect();
        }
    }, { threshold: 0.5 });
    observer.observe(el);
}

// ==================== 关键发现 ====================
function renderInsights() {
    const container = document.getElementById('insights-grid');
    if (!container) return;

    const stats = calcStats();

    // 找出最大省份
    const topProvince = Object.entries(stats.provinceStats).sort((a, b) => b[1] - a[1])[0];

    // 找出最大海域
    const topSea = Object.entries(stats.seaStats).sort((a, b) => b[1] - a[1])[0];

    // 找出最大批次
    const topBatch = Object.entries(stats.batchStats).sort((a, b) => b[1] - a[1])[0];

    // 找出最大城市
    const topCity = Object.entries(stats.cityStats).sort((a, b) => b[1] - a[1])[0];

    const insights = [
        {
            icon: 'fas fa-map-marker-alt',
            color: 'from-blue-500 to-cyan-500',
            title: '山东省领先',
            value: `${topProvince[1]}个`,
            desc: `${topProvince[0]}拥有最多的国家级海洋牧场，占全国总量的${(topProvince[1] / stats.total * 100).toFixed(1)}%`
        },
        {
            icon: 'fas fa-water',
            color: 'from-cyan-500 to-teal-500',
            title: '黄海为主',
            value: `${topSea[1]}个`,
            desc: `${topSea[0]}海域承载了最多的海洋牧场，占比${(topSea[1] / stats.total * 100).toFixed(1)}%`
        },
        {
            icon: 'fas fa-layer-group',
            color: 'from-violet-500 to-purple-500',
            title: '第6批最多',
            value: `第${topBatch[0]}批`,
            desc: `第${topBatch[0]}批认定${topBatch[1]}个示范区，是历批次中规模最大的一次`
        },
        {
            icon: 'fas fa-city',
            color: 'from-amber-500 to-orange-500',
            title: '城市集中度',
            value: topCity[0],
            desc: `${topCity[0]}拥有${topCity[1]}个海洋牧场，是城市分布最集中的区域`
        }
    ];

    container.innerHTML = insights.map(item => `
        <div class="insight-card">
            <div class="flex items-center gap-3 mb-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white">
                    <i class="${item.icon}"></i>
                </div>
                <div>
                    <div class="text-xs text-slate-500">${item.title}</div>
                    <div class="text-xl font-bold text-white">${item.value}</div>
                </div>
            </div>
            <p class="text-xs text-slate-400 leading-relaxed">${item.desc}</p>
        </div>
    `).join('');
}

// ==================== 批次卡片 ====================
function renderBatchCards() {
    const container = document.getElementById('batch-cards');
    if (!container) return;

    const stats = calcStats();
    const batches = Object.keys(stats.batchStats).sort((a, b) => a - b);

    container.innerHTML = batches.map(batch => {
        const count = stats.batchStats[batch];
        const batchRanches = ranches.filter(r => r.batch === parseInt(batch));
        const provinces = [...new Set(batchRanches.map(r => r.province))];
        const seas = [...new Set(batchRanches.map(r => r.sea))];

        return `
            <div class="batch-card" style="--batch-color: ${BATCH_COLORS[batch]}">
                <div style="position:absolute;top:0;left:0;width:4px;height:100%;background:${BATCH_COLORS[batch]}"></div>
                <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full" style="background:${BATCH_COLORS[batch]}"></span>
                        <span class="font-bold text-white">第${batch}批</span>
                    </div>
                    <span class="text-2xl font-bold" style="color:${BATCH_COLORS[batch]}">${count}</span>
                </div>
                <div class="text-xs text-slate-400 space-y-1">
                    <div><i class="fas fa-map-marker-alt mr-1 text-slate-500"></i>覆盖 ${provinces.length} 个省市区</div>
                    <div><i class="fas fa-water mr-1 text-slate-500"></i>分布于 ${seas.join('、')}</div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== 数据表格 ====================
let currentFilter = { search: '', batch: '', province: '', sea: '' };
let currentPage = 1;
const PAGE_SIZE = 20;
let sortField = 'batch';
let sortDir = 1;

function renderDataTable() {
    const tbody = document.getElementById('data-table-body');
    if (!tbody) return;

    let filtered = ranches.filter(r => {
        const matchSearch = !currentFilter.search ||
            r.name.includes(currentFilter.search) ||
            r.city.includes(currentFilter.search) ||
            r.province.includes(currentFilter.search);
        const matchBatch = !currentFilter.batch || r.batch === parseInt(currentFilter.batch);
        const matchProvince = !currentFilter.province || r.province === currentFilter.province;
        const matchSea = !currentFilter.sea || r.sea === currentFilter.sea;
        return matchSearch && matchBatch && matchProvince && matchSea;
    });

    // 排序
    filtered.sort((a, b) => {
        let va = a[sortField];
        let vb = b[sortField];
        if (typeof va === 'string') return va.localeCompare(vb) * sortDir;
        return (va - vb) * sortDir;
    });

    // 分页
    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    if (currentPage > totalPages) currentPage = totalPages || 1;
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageData = filtered.slice(start, start + PAGE_SIZE);

    tbody.innerHTML = pageData.map(r => `
        <tr class="cursor-pointer" onclick="showDetail(${ranches.indexOf(r)})">
            <td class="font-medium text-white">${r.name}</td>
            <td>${r.province}</td>
            <td>${r.city}</td>
            <td><span class="sea-badge ${r.sea}">${r.sea}</span></td>
            <td>
                <span class="batch-badge">
                    <span class="w-2 h-2 rounded-full" style="background:${BATCH_COLORS[r.batch]}"></span>
                    第${r.batch}批
                </span>
            </td>
            <td>${r.area ? r.area.toLocaleString() : '-'}</td>
            <td class="font-mono text-xs text-slate-500">${r.lat ? r.lat.toFixed(2) : '-'}, ${r.lng ? r.lng.toFixed(2) : '-'}</td>
            <td>
                <button class="text-cyan-400 hover:text-cyan-300 text-xs" onclick="event.stopPropagation();showDetail(${ranches.indexOf(r)})">
                    <i class="fas fa-eye mr-1"></i>查看
                </button>
            </td>
        </tr>
    `).join('');

    document.getElementById('filtered-count').textContent = filtered.length;
    document.getElementById('total-count-table').textContent = ranches.length;

    // 分页
    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const container = document.getElementById('pagination');
    if (!container) return;

    document.getElementById('page-info').textContent = `第 ${currentPage} 页 / 共 ${totalPages} 页`;

    let html = '';
    html += `<button class="page-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})"><i class="fas fa-chevron-left"></i></button>`;

    const maxShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxShow / 2));
    let endPage = Math.min(totalPages, startPage + maxShow - 1);
    if (endPage - startPage < maxShow - 1) {
        startPage = Math.max(1, endPage - maxShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }

    html += `<button class="page-btn" ${currentPage >= totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})"><i class="fas fa-chevron-right"></i></button>`;

    container.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderDataTable();
}

// 详情弹窗
function showDetail(index) {
    const r = ranches[index];
    if (!r) return;

    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');

    title.textContent = r.name;
    content.innerHTML = `
        <div class="modal-field">
            <span class="modal-label">省份</span>
            <span class="modal-value">${r.province}</span>
        </div>
        <div class="modal-field">
            <span class="modal-label">城市</span>
            <span class="modal-value">${r.city}</span>
        </div>
        <div class="modal-field">
            <span class="modal-label">海域</span>
            <span class="modal-value"><span class="sea-badge ${r.sea}">${r.sea}</span></span>
        </div>
        <div class="modal-field">
            <span class="modal-label">批次</span>
            <span class="modal-value"><span class="batch-badge"><span class="w-2 h-2 rounded-full" style="background:${BATCH_COLORS[r.batch]}"></span> 第${r.batch}批</span></span>
        </div>
        <div class="modal-field">
            <span class="modal-label">坐标</span>
            <span class="modal-value font-mono">${r.lat?.toFixed(4)}, ${r.lng?.toFixed(4)}</span>
        </div>
        ${r.area ? `<div class="modal-field"><span class="modal-label">用海面积</span><span class="modal-value">${r.area} 公顷</span></div>` : ''}
        ${r.investment ? `<div class="modal-field"><span class="modal-label">投资金额</span><span class="modal-value">${r.investment}</span></div>` : ''}
        ${r.year ? `<div class="modal-field"><span class="modal-label">截至年份</span><span class="modal-value">${r.year}</span></div>` : ''}
        ${r.distance ? `<div class="modal-field"><span class="modal-label">离岸距离</span><span class="modal-value">${r.distance}</span></div>` : ''}
        ${r.depth ? `<div class="modal-field"><span class="modal-label">水深</span><span class="modal-value">${r.depth}</span></div>` : ''}
        ${r.products ? `<div class="modal-field"><span class="modal-label">养殖品种</span><span class="modal-value text-cyan-400">${r.products}</span></div>` : ''}
        ${r.construction ? `<div class="modal-field"><span class="modal-label">建设内容</span><span class="modal-value text-xs leading-relaxed">${r.construction}</span></div>` : ''}
    `;

    modal.classList.remove('hidden');
}

// 关闭弹窗
document.getElementById('modal-close')?.addEventListener('click', () => {
    document.getElementById('detail-modal').classList.add('hidden');
});
document.getElementById('modal-overlay')?.addEventListener('click', () => {
    document.getElementById('detail-modal').classList.add('hidden');
});

// ==================== 筛选器 ====================
function setupFilters() {
    // 填充批次选项
    const batchSelect = document.getElementById('filter-batch');
    const stats = calcStats();
    Object.keys(stats.batchStats).sort((a, b) => a - b).forEach(b => {
        const opt = document.createElement('option');
        opt.value = b;
        opt.textContent = `第${b}批`;
        batchSelect.appendChild(opt);
    });

    // 填充省份选项
    const provinceSelect = document.getElementById('filter-province');
    Object.keys(stats.provinceStats).sort().forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        provinceSelect.appendChild(opt);
    });

    // 填充海域选项
    const seaSelect = document.getElementById('filter-sea');
    Object.keys(stats.seaStats).forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        seaSelect.appendChild(opt);
    });

    // 事件绑定
    document.getElementById('search-input')?.addEventListener('input', (e) => {
        currentFilter.search = e.target.value;
        currentPage = 1;
        renderDataTable();
    });

    batchSelect?.addEventListener('change', (e) => {
        currentFilter.batch = e.target.value;
        currentPage = 1;
        renderDataTable();
    });

    provinceSelect?.addEventListener('change', (e) => {
        currentFilter.province = e.target.value;
        currentPage = 1;
        renderDataTable();
    });

    seaSelect?.addEventListener('change', (e) => {
        currentFilter.sea = e.target.value;
        currentPage = 1;
        renderDataTable();
    });

    document.getElementById('btn-export')?.addEventListener('click', exportCSV);

    // 排序
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const field = th.dataset.sort;
            if (sortField === field) {
                sortDir *= -1;
            } else {
                sortField = field;
                sortDir = 1;
            }
            renderDataTable();
        });
    });
}

function exportCSV() {
    let filtered = ranches.filter(r => {
        const matchSearch = !currentFilter.search ||
            r.name.includes(currentFilter.search) ||
            r.city.includes(currentFilter.search);
        const matchBatch = !currentFilter.batch || r.batch === parseInt(currentFilter.batch);
        const matchProvince = !currentFilter.province || r.province === currentFilter.province;
        const matchSea = !currentFilter.sea || r.sea === currentFilter.sea;
        return matchSearch && matchBatch && matchProvince && matchSea;
    });

    const header = '名称,省份,城市,海域,批次,经度,纬度,用海面积(公顷),投资金额,养殖产品\n';
    const rows = filtered.map(r => {
        const name = `"${r.name}"`;
        const products = `"${r.products || ''}"`;
        const investment = `"${r.investment || ''}"`;
        return `${name},${r.province},${r.city},${r.sea},${r.batch},${r.lng},${r.lat},${r.area || ''},${investment},${products}`;
    }).join('\n');

    const csv = header + rows;
    const bom = '﻿';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = '国家级海洋牧场数据.csv';
    link.click();
}
