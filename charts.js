// charts.js - 图表可视化

const chartInstances = {};

function getChart(id) {
    if (chartInstances[id]) {
        chartInstances[id].dispose();
    }
    const dom = document.getElementById(id);
    if (!dom) return null;
    chartInstances[id] = echarts.init(dom, 'dark');
    return chartInstances[id];
}

// 海域分布环形图
function renderSeaDistChart() {
    const chart = getChart('chart-sea-dist');
    if (!chart) return;

    const stats = calcStats();
    const data = Object.entries(stats.seaStats).map(([name, value]) => ({
        name,
        value,
        itemStyle: { color: SEA_COLORS[name] }
    }));

    chart.setOption({
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: '{b}: {c}个 ({d}%)'
        },
        legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            textStyle: { fontSize: 11, color: '#94a3b8' },
            itemWidth: 10,
            itemHeight: 10
        },
        series: [{
            type: 'pie',
            radius: ['45%', '72%'],
            center: ['38%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
                borderRadius: 8,
                borderColor: '#0f172a',
                borderWidth: 3
            },
            label: { show: false },
            emphasis: {
                label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#fff' },
                itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0,0,0,0.3)' }
            },
            labelLine: { show: false },
            data
        }]
    });
}

// 省份排名柱状图
function renderProvinceRankChart() {
    const chart = getChart('chart-province-rank');
    if (!chart) return;

    const stats = calcStats();
    const sorted = Object.entries(stats.provinceStats).sort((a, b) => b[1] - a[1]);
    const provinces = sorted.map(x => x[0]);
    const values = sorted.map(x => x[1]);

    chart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: '{b}: {c}个'
        },
        grid: { left: 70, right: 30, top: 10, bottom: 20 },
        xAxis: {
            type: 'value',
            axisLine: { show: false },
            splitLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#64748b', fontSize: 11 }
        },
        yAxis: {
            type: 'category',
            data: provinces.reverse(),
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#94a3b8', fontSize: 12 }
        },
        series: [{
            type: 'bar',
            data: values.reverse().map((v, i) => ({
                value: v,
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                        { offset: 0, color: i >= provinces.length - 3 ? '#f59e0b' : '#22d3ee' },
                        { offset: 1, color: i >= provinces.length - 3 ? '#f97316' : '#3b82f6' }
                    ]),
                    borderRadius: [0, 4, 4, 0]
                }
            })),
            barWidth: 14,
            label: {
                show: true,
                position: 'right',
                formatter: '{c}',
                color: '#64748b',
                fontSize: 11
            }
        }]
    });
}

// 批次分布饼图
function renderBatchPieChart() {
    const chart = getChart('chart-batch-pie');
    if (!chart) return;

    const stats = calcStats();
    const data = Object.entries(stats.batchStats)
        .sort((a, b) => a[0] - b[0])
        .map(([batch, count]) => ({
            name: `第${batch}批`,
            value: count,
            itemStyle: { color: BATCH_COLORS[batch] }
        }));

    chart.setOption({
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: '{b}: {c}个 ({d}%)'
        },
        legend: {
            orient: 'vertical',
            right: 5,
            top: 'middle',
            textStyle: { fontSize: 10, color: '#94a3b8' },
            itemWidth: 8,
            itemHeight: 8
        },
        series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['35%', '50%'],
            itemStyle: {
                borderRadius: 6,
                borderColor: '#0f172a',
                borderWidth: 2
            },
            label: { show: false },
            emphasis: {
                label: { show: true, fontSize: 12, fontWeight: 'bold', color: '#fff' }
            },
            data
        }]
    });
}

// 省份批次堆叠图
function renderProvinceBatchChart() {
    const chart = getChart('chart-province-batch');
    if (!chart) return;

    const stats = calcStats();
    const provinces = Object.keys(stats.provinceStats).sort((a, b) => stats.provinceStats[b] - stats.provinceStats[a]);
    const batches = Object.keys(stats.batchStats).sort((a, b) => a - b);

    const series = batches.map(batch => ({
        name: `第${batch}批`,
        type: 'bar',
        stack: 'total',
        barWidth: 16,
        itemStyle: {
            color: BATCH_COLORS[batch],
            borderRadius: parseInt(batch) === parseInt(batches[batches.length - 1]) ? [3, 3, 0, 0] : [0, 0, 0, 0]
        },
        data: provinces.map(p => ranches.filter(r => r.province === p && r.batch === parseInt(batch)).length)
    }));

    chart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' }
        },
        legend: {
            data: series.map(s => s.name),
            bottom: 0,
            textStyle: { fontSize: 10, color: '#94a3b8' },
            itemWidth: 10,
            itemHeight: 10
        },
        grid: { left: 60, right: 15, top: 10, bottom: 40 },
        xAxis: {
            type: 'category',
            data: provinces,
            axisLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#94a3b8', fontSize: 10, rotate: 30 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'value',
            axisLine: { show: false },
            splitLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#64748b', fontSize: 10 }
        },
        series
    });
}

// 面积分布直方图
function renderAreaDistChart() {
    const chart = getChart('chart-area-dist');
    if (!chart) return;

    const areas = ranches.filter(r => r.area).map(r => r.area);
    const buckets = [
        { label: '<100', min: 0, max: 100 },
        { label: '100-500', min: 100, max: 500 },
        { label: '500-1000', min: 500, max: 1000 },
        { label: '1000-3000', min: 1000, max: 3000 },
        { label: '3000-5000', min: 3000, max: 5000 },
        { label: '5000-10000', min: 5000, max: 10000 },
        { label: '>10000', min: 10000, max: Infinity }
    ];

    const counts = buckets.map(b => areas.filter(a => a >= b.min && a < b.max).length);

    chart.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: '{b} 公顷: {c}个牧场'
        },
        grid: { left: 50, right: 20, top: 20, bottom: 30 },
        xAxis: {
            type: 'category',
            data: buckets.map(b => b.label),
            axisLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#94a3b8', fontSize: 10 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'value',
            axisLine: { show: false },
            splitLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#64748b', fontSize: 10 }
        },
        series: [{
            type: 'bar',
            data: counts.map((v, i) => ({
                value: v,
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#22d3ee' },
                        { offset: 1, color: '#3b82f6' }
                    ]),
                    borderRadius: [4, 4, 0, 0]
                }
            })),
            barWidth: 24,
            label: {
                show: true,
                position: 'top',
                formatter: '{c}',
                color: '#64748b',
                fontSize: 10
            }
        }]
    });
}

// 海域-批次热力图
function renderHeatmapChart() {
    const chart = getChart('chart-heatmap');
    if (!chart) return;

    const seas = ['渤海', '黄海', '东海', '南海'];
    const batches = [];
    for (let i = 1; i <= 9; i++) {
        if (ranches.some(r => r.batch === i)) batches.push(i);
    }

    const data = [];
    seas.forEach((sea, si) => {
        batches.forEach((batch, bi) => {
            const count = ranches.filter(r => r.sea === sea && r.batch === batch).length;
            data.push([bi, si, count]);
        });
    });

    chart.setOption({
        tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: function(params) {
                return `${seas[params.value[1]]} · 第${batches[params.value[0]]}批: ${params.value[2]}个`;
            }
        },
        grid: { left: 60, right: 30, top: 10, bottom: 30 },
        xAxis: {
            type: 'category',
            data: batches.map(b => `第${b}批`),
            axisLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#94a3b8', fontSize: 10 },
            axisTick: { show: false }
        },
        yAxis: {
            type: 'category',
            data: seas,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#94a3b8', fontSize: 11 }
        },
        visualMap: {
            min: 0,
            max: Math.max(...data.map(d => d[2])),
            calculable: false,
            orient: 'horizontal',
            left: 'center',
            bottom: 0,
            inRange: {
                color: ['#0f172a', '#164e63', '#155e75', '#0891b2', '#22d3ee']
            },
            textStyle: { color: '#64748b', fontSize: 10 },
            show: false
        },
        series: [{
            type: 'heatmap',
            data,
            label: {
                show: true,
                color: '#e2e8f0',
                fontSize: 11,
                fontWeight: 'bold'
            },
            itemStyle: {
                borderColor: '#0f172a',
                borderWidth: 2,
                borderRadius: 4
            }
        }]
    });
}

// 批次演进时间线图
function renderTimelineChart() {
    const chart = getChart('chart-timeline');
    if (!chart) return;

    const stats = calcStats();
    const batches = Object.keys(stats.batchStats).sort((a, b) => a - b);
    const counts = batches.map(b => stats.batchStats[b]);

    // 累计
    const cumsum = [];
    counts.forEach((v, i) => {
        cumsum.push((cumsum[i - 1] || 0) + v);
    });

    chart.setOption({
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            borderColor: 'rgba(51, 65, 85, 0.5)',
            textStyle: { color: '#e2e8f0' },
            formatter: function(params) {
                let html = `<div style="font-weight:bold;margin-bottom:4px">${params[0].axisValue}</div>`;
                params.forEach(p => {
                    html += `<div>${p.marker} ${p.seriesName}: <strong>${p.value}</strong>个</div>`;
                });
                return html;
            }
        },
        legend: {
            data: ['新增数量', '累计数量'],
            top: 10,
            textStyle: { color: '#94a3b8', fontSize: 11 }
        },
        grid: { left: 60, right: 60, top: 50, bottom: 30 },
        xAxis: {
            type: 'category',
            data: batches.map(b => `第${b}批`),
            axisLine: { lineStyle: { color: '#1e293b' } },
            axisLabel: { color: '#94a3b8', fontSize: 11 },
            axisTick: { show: false }
        },
        yAxis: [
            {
                type: 'value',
                name: '新增',
                nameTextStyle: { color: '#64748b', fontSize: 10 },
                axisLine: { show: false },
                splitLine: { lineStyle: { color: '#1e293b' } },
                axisLabel: { color: '#64748b', fontSize: 10 }
            },
            {
                type: 'value',
                name: '累计',
                nameTextStyle: { color: '#64748b', fontSize: 10 },
                axisLine: { show: false },
                splitLine: { show: false },
                axisLabel: { color: '#64748b', fontSize: 10 }
            }
        ],
        series: [
            {
                name: '新增数量',
                type: 'bar',
                data: counts.map((v, i) => ({
                    value: v,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: BATCH_COLORS[batches[i]] },
                            { offset: 1, color: BATCH_COLORS[batches[i]] + '66' }
                        ]),
                        borderRadius: [4, 4, 0, 0]
                    }
                })),
                barWidth: 20,
                label: {
                    show: true,
                    position: 'top',
                    formatter: '{c}',
                    color: '#94a3b8',
                    fontSize: 10
                }
            },
            {
                name: '累计数量',
                type: 'line',
                yAxisIndex: 1,
                data: cumsum,
                smooth: true,
                symbol: 'circle',
                symbolSize: 8,
                lineStyle: { color: '#22d3ee', width: 3 },
                itemStyle: { color: '#22d3ee', borderColor: '#0f172a', borderWidth: 2 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(34, 211, 238, 0.2)' },
                        { offset: 1, color: 'rgba(34, 211, 238, 0)' }
                    ])
                }
            }
        ]
    });
}

// 渲染所有图表
function renderAllCharts() {
    renderSeaDistChart();
    renderProvinceRankChart();
    renderBatchPieChart();
    renderProvinceBatchChart();
    renderAreaDistChart();
    renderHeatmapChart();
    renderTimelineChart();
}

// 响应式
window.addEventListener('resize', () => {
    Object.values(chartInstances).forEach(chart => {
        chart && chart.resize();
    });
});
