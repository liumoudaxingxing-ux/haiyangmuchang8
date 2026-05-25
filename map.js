// map.js - 地图可视化

let chinaMapChart = null;
let currentBatchFilter = 'all';

// 加载中国地图
async function loadChinaMap() {
    const chartDom = document.getElementById('china-map');
    if (!chartDom) return;
    chinaMapChart = echarts.init(chartDom, 'dark');

    // 使用本地地图数据文件
    try {
        console.log('加载本地地图数据');
        const res = await fetch('china-map.json');
        if (!res.ok) {
            throw new Error('本地地图数据加载失败');
        }
        const chinaJson = await res.json();
        echarts.registerMap('china', chinaJson);
        console.log('地图加载成功');
        renderChinaMap();
        setupBatchFilter();
    } catch (e) {
        console.error('地图加载失败:', e);
        chartDom.innerHTML = '<div class="flex items-center justify-center h-full text-slate-500"><i class="fas fa-exclamation-triangle mr-2"></i>地图加载失败，请刷新页面重试</div>';
    }
}

function setupBatchFilter() {
    const container = document.getElementById('batch-filter');
    if (!container) return;

    const stats = calcStats();
    const batches = Object.keys(stats.batchStats).sort((a, b) => a - b);

    let html = '<button class="batch-btn active" data-batch="all"><span class="w-2 h-2 rounded-full bg-white"></span> 全部批次</button>';
    batches.forEach(b => {
        html += `<button class="batch-btn" data-batch="${b}">
            <span class="w-2 h-2 rounded-full" style="background:${BATCH_COLORS[b]}"></span>
            第${b}批 (${stats.batchStats[b]})
        </button>`;
    });
    container.innerHTML = html;

    container.querySelectorAll('.batch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('.batch-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentBatchFilter = btn.dataset.batch;
            renderChinaMap();
        });
    });
}

function renderChinaMap() {
    if (!chinaMapChart) return;

    const filtered = currentBatchFilter === 'all'
        ? ranches
        : ranches.filter(r => r.batch === parseInt(currentBatchFilter));

    // 散点数据
    const scatterData = filtered.map(r => ({
        name: r.name,
        value: [r.lng, r.lat, r.batch],
        itemStyle: { color: BATCH_COLORS[r.batch] },
        province: r.province,
        city: r.city,
        sea: r.sea,
        batch: r.batch,
        area: r.area,
        investment: r.investment,
        products: r.products
    }));

    const option = {
        backgroundColor: 'transparent',
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            borderWidth: 1,
            textStyle: { color: '#e2e8f0', fontSize: 13 },
            padding: [12, 16],
            extraCssText: 'border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.3);',
            formatter: function(params) {
                if (params.seriesType === 'scatter' || params.seriesType === 'effectScatter') {
                    const d = params.data;
                    return `<div style="font-weight:700;margin-bottom:6px;color:#fff;font-size:14px">${d.name}</div>
                            <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:12px">
                                <span style="color:#64748b">省份</span><span>${d.province}</span>
                                <span style="color:#64748b">城市</span><span>${d.city}</span>
                                <span style="color:#64748b">海域</span><span>${d.sea}</span>
                                <span style="color:#64748b">批次</span><span style="color:${BATCH_COLORS[d.batch]}">第${d.batch}批</span>
                                ${d.area ? `<span style="color:#64748b">面积</span><span>${d.area} 公顷</span>` : ''}
                            </div>`;
                }
                return params.name;
            }
        },
        geo: {
            map: 'china',
            roam: true,
            zoom: 1.3,
            center: [108, 35],
            label: { show: false },
            itemStyle: {
                areaColor: '#1e293b',
                borderColor: '#334155',
                borderWidth: 1
            },
            emphasis: {
                itemStyle: { areaColor: '#1e3a5f' },
                label: { show: true, color: '#94a3b8', fontSize: 11 }
            },
            regions: [
                { name: '南海诸岛', itemStyle: { areaColor: '#1e293b', borderColor: '#334155' } }
            ]
        },
        series: [
            {
                type: 'scatter',
                coordinateSystem: 'geo',
                data: scatterData,
                symbolSize: function(val) {
                    return currentBatchFilter === 'all' ? 8 : 12;
                },
                emphasis: {
                    scale: 2,
                    itemStyle: {
                        shadowBlur: 20,
                        shadowColor: 'rgba(34, 211, 238, 0.4)'
                    }
                }
            },
            // 添加涟漪效果（仅显示前20个避免性能问题）
            {
                type: 'effectScatter',
                coordinateSystem: 'geo',
                data: scatterData.slice(0, 20).map(d => ({
                    ...d,
                    symbolSize: 6
                })),
                rippleEffect: {
                    brushType: 'stroke',
                    scale: 3,
                    period: 5
                },
                showEffectOn: 'render',
                zlevel: 1
            }
        ]
    };

    chinaMapChart.setOption(option, true);

    // 点击事件
    chinaMapChart.on('click', function(params) {
        if (params.seriesType === 'scatter' || params.seriesType === 'effectScatter') {
            const d = params.data;
            showMapInfo(d);
        }
    });

    // 更新省份排名
    renderMapProvinceRank(filtered);
}

function showMapInfo(d) {
    const container = document.getElementById('map-info');
    if (!container) return;

    container.innerHTML = `
        <div class="space-y-2">
            <div class="text-white font-semibold text-base">${d.name}</div>
            <div class="grid grid-cols-2 gap-2 text-xs">
                <div><span class="text-slate-500">省份：</span>${d.province}</div>
                <div><span class="text-slate-500">城市：</span>${d.city}</div>
                <div><span class="text-slate-500">海域：</span><span class="sea-badge ${d.sea}">${d.sea}</span></div>
                <div><span class="text-slate-500">批次：</span><span style="color:${BATCH_COLORS[d.batch]}">第${d.batch}批</span></div>
                ${d.area ? `<div class="col-span-2"><span class="text-slate-500">用海面积：</span>${d.area} 公顷</div>` : ''}
                ${d.investment ? `<div class="col-span-2"><span class="text-slate-500">投资：</span>${d.investment}</div>` : ''}
            </div>
            ${d.products ? `<div class="text-xs"><span class="text-slate-500">养殖品种：</span><span class="text-cyan-400">${d.products}</span></div>` : ''}
        </div>
    `;
}

function renderMapProvinceRank(data) {
    const container = document.getElementById('map-province-rank');
    if (!container) return;

    const provinceCounts = {};
    data.forEach(r => {
        provinceCounts[r.province] = (provinceCounts[r.province] || 0) + 1;
    });

    const sorted = Object.entries(provinceCounts).sort((a, b) => b[1] - a[1]);
    const max = sorted[0]?.[1] || 1;

    container.innerHTML = sorted.slice(0, 12).map(([province, count], i) => {
        const width = (count / max * 100).toFixed(0);
        const isTop3 = i < 3;
        return `
            <div class="rank-bar-container">
                <span class="text-xs w-4 text-right ${isTop3 ? 'text-amber-400 font-bold' : 'text-slate-500'}">${i + 1}</span>
                <span class="text-xs w-12 ${isTop3 ? 'text-white font-semibold' : 'text-slate-400'}">${province}</span>
                <div class="rank-bar-track">
                    <div class="rank-bar-fill ${isTop3 ? 'top' : ''}" style="width:${width}%"></div>
                </div>
                <span class="text-xs text-slate-500 w-8 text-right">${count}</span>
            </div>
        `;
    }).join('');
}

// 响应式
window.addEventListener('resize', () => {
    chinaMapChart && chinaMapChart.resize();
});
