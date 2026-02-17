// GoldWise - Application Logic

// Gold Prices (simulated real-time data)
const goldPrices = {
    '24': 7245,
    '22': 6641,
    '18': 5434
};

const priceChanges = {
    '24': { amount: 45, percent: 0.62 },
    '22': { amount: 38, percent: 0.58 },
    '18': { amount: 28, percent: 0.52 }
};

// Conversion rates
const conversionRates = {
    gram: 1,
    tola: 11.6638,
    oz: 31.1035
};

// Historical price data (30 days)
function generateHistoricalData(days) {
    const data = [];
    const basePrice = 7100;
    let currentPrice = basePrice;

    for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const change = (Math.random() - 0.45) * 80;
        currentPrice = Math.max(6900, Math.min(7400, currentPrice + change));
        data.push({
            date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            price: Math.round(currentPrice)
        });
    }
    return data;
}

// DOM Ready
document.addEventListener('DOMContentLoaded', function () {
    try {
        initMobileMenu();
        initCalculator();
        initPriceChart();
        initHallmarkDecoder();
        initPriceUpdates();
        updateDateTime();
    } catch (error) {
        console.error('Initialization error:', error);
        // Gracefully handle errors without breaking the entire app
    }
});

// Mobile Menu
function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            const isActive = mobileMenu.classList.toggle('active');
            menuBtn.setAttribute('aria-expanded', isActive);
            const icon = menuBtn.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                menuBtn.setAttribute('aria-expanded', 'false');
                menuBtn.querySelector('i').classList.add('fa-bars');
                menuBtn.querySelector('i').classList.remove('fa-times');
            });
        });
    }
}

// Calculator
function initCalculator() {
    const calculateBtn = document.getElementById('calculateBtn');
    const weightInput = document.getElementById('goldWeight');
    const unitSelect = document.getElementById('weightUnit');

    if (calculateBtn) {
        calculateBtn.addEventListener('click', calculateGoldValue);

        if (weightInput) {
            weightInput.addEventListener('input', calculateGoldValue);
        }

        document.querySelectorAll('input[name="purity"]').forEach(radio => {
            radio.addEventListener('change', calculateGoldValue);
        });

        if (unitSelect) {
            unitSelect.addEventListener('change', calculateGoldValue);
        }

        calculateGoldValue();
    }
}

function calculateGoldValue() {
    const weight = parseFloat(document.getElementById('goldWeight').value) || 0;
    const unit = document.getElementById('weightUnit').value;
    const purity = document.querySelector('input[name="purity"]:checked')?.value || '24';

    const weightInGrams = weight * conversionRates[unit];
    const pricePerGram = goldPrices[purity];
    const totalValue = Math.round(weightInGrams * pricePerGram);

    const resultAmount = document.getElementById('resultAmount');
    const resultBreakdown = document.getElementById('resultBreakdown');

    if (resultAmount) {
        resultAmount.textContent = totalValue.toLocaleString('en-IN');
    }

    if (resultBreakdown) {
        const unitLabel = unit === 'gram' ? 'grams' : unit === 'tola' ? 'tola' : 'oz';
        resultBreakdown.textContent = `${weight} ${unitLabel} × ₹${pricePerGram.toLocaleString('en-IN')}/g (${purity}K)`;
    }
}

// Price Chart
function initPriceChart() {
    const ctx = document.getElementById('priceChart');
    if (!ctx) return;

    let historicalData = generateHistoricalData(30);
    let chart = createChart(ctx, historicalData);

    updateInsights(historicalData);

    document.querySelectorAll('.trend-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            document.querySelectorAll('.trend-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            const period = parseInt(this.dataset.period);
            historicalData = generateHistoricalData(period);

            chart.data.labels = historicalData.map(d => d.date);
            chart.data.datasets[0].data = historicalData.map(d => d.price);
            chart.update();

            updateInsights(historicalData);
        });
    });
}

function createChart(ctx, data) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: '24K Gold Price (₹/gram)',
                data: data.map(d => d.price),
                borderColor: '#FFD700',
                backgroundColor: 'rgba(255, 215, 0, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#FFD700',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: 'index' },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 37, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#FFD700',
                    borderColor: 'rgba(255, 215, 0, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `₹${context.raw.toLocaleString('en-IN')}/gram`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#6B6B7B', maxRotation: 0 }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: '#6B6B7B',
                        callback: (value) => '₹' + value.toLocaleString('en-IN')
                    }
                }
            }
        }
    });
}

function updateInsights(data) {
    const prices = data.map(d => d.price);
    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);

    const highEl = document.getElementById('highValue');
    const lowEl = document.getElementById('lowValue');
    const avgEl = document.getElementById('avgValue');

    if (highEl) highEl.textContent = `₹${high.toLocaleString('en-IN')}`;
    if (lowEl) lowEl.textContent = `₹${low.toLocaleString('en-IN')}`;
    if (avgEl) avgEl.textContent = `₹${avg.toLocaleString('en-IN')}`;

    // Update trend indicator
    const lastPrice = prices[prices.length - 1];
    const firstPrice = prices[0];
    const trendIndicator = document.getElementById('trendIndicator');

    if (trendIndicator) {
        if (lastPrice > firstPrice) {
            trendIndicator.innerHTML = '<i class="fas fa-arrow-trend-up"></i><span>Bullish Trend</span>';
            trendIndicator.style.background = 'rgba(16, 185, 129, 0.1)';
            trendIndicator.style.color = '#10B981';
        } else {
            trendIndicator.innerHTML = '<i class="fas fa-arrow-trend-down"></i><span>Bearish Trend</span>';
            trendIndicator.style.background = 'rgba(239, 68, 68, 0.1)';
            trendIndicator.style.color = '#EF4444';
        }
    }
}

// Hallmark Decoder
const mockHallmarkData = {
    'A12B3C': { purity: '22K (916)', jeweler: 'Tanishq - Titan Company Ltd', center: 'Chennai Assay Office' },
    'B45D6E': { purity: '24K (999)', jeweler: 'Kalyan Jewellers', center: 'Mumbai Assay Office' },
    'C78F9G': { purity: '18K (750)', jeweler: 'Malabar Gold & Diamonds', center: 'Bangalore Assay Office' },
    'D01H2I': { purity: '22K (916)', jeweler: 'PC Jeweller', center: 'Delhi Assay Office' },
    'E34J5K': { purity: '22K (916)', jeweler: 'Joyalukkas', center: 'Hyderabad Assay Office' }
};

function initHallmarkDecoder() {
    const verifyBtn = document.getElementById('verifyHallmark');
    const hallmarkInput = document.getElementById('hallmarkInput');

    if (verifyBtn) {
        verifyBtn.addEventListener('click', verifyHallmark);
    }

    if (hallmarkInput) {
        hallmarkInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') verifyHallmark();
        });
    }
}

function verifyHallmark() {
    const input = document.getElementById('hallmarkInput').value.toUpperCase().trim();
    const resultSection = document.getElementById('hallmarkResult');

    if (input.length !== 6) {
        alert('Please enter a valid 6-character HUID');
        return;
    }

    resultSection.classList.add('active');

    // Check if we have mock data, otherwise generate random
    let data = mockHallmarkData[input];

    if (!data) {
        const purities = ['22K (916)', '24K (999)', '18K (750)'];
        const jewelers = ['Tanishq', 'Kalyan Jewellers', 'Malabar Gold', 'PC Jeweller', 'Joyalukkas', 'Senco Gold', 'TBZ'];
        const centers = ['Mumbai', 'Delhi', 'Chennai', 'Bangalore', 'Hyderabad', 'Kolkata'];

        data = {
            purity: purities[Math.floor(Math.random() * purities.length)],
            jeweler: jewelers[Math.floor(Math.random() * jewelers.length)],
            center: centers[Math.floor(Math.random() * centers.length)] + ' Assay Office'
        };
    }

    document.getElementById('huidValue').textContent = input;
    document.getElementById('purityValue').textContent = data.purity;
    document.getElementById('jewelerValue').textContent = data.jeweler;
    document.getElementById('centerValue').textContent = data.center;
}

// Simulated Price Updates
function initPriceUpdates() {
    setInterval(() => {
        const fluctuation = (Math.random() - 0.5) * 10;

        Object.keys(goldPrices).forEach(purity => {
            goldPrices[purity] = Math.round(goldPrices[purity] + fluctuation);
        });

        updatePriceDisplay();
    }, 30000);

    updatePriceDisplay();
}

function updatePriceDisplay() {
    const price24k = document.getElementById('price24k');
    const price22k = document.getElementById('price22k');
    const price18k = document.getElementById('price18k');

    if (price24k) price24k.textContent = goldPrices['24'].toLocaleString('en-IN');
    if (price22k) price22k.textContent = goldPrices['22'].toLocaleString('en-IN');
    if (price18k) price18k.textContent = goldPrices['18'].toLocaleString('en-IN');

    const price24k10g = document.getElementById('price24k10g');
    const price22k10g = document.getElementById('price22k10g');
    const price18k10g = document.getElementById('price18k10g');

    if (price24k10g) price24k10g.textContent = '₹' + (goldPrices['24'] * 10).toLocaleString('en-IN');
    if (price22k10g) price22k10g.textContent = '₹' + (goldPrices['22'] * 10).toLocaleString('en-IN');
    if (price18k10g) price18k10g.textContent = '₹' + (goldPrices['18'] * 10).toLocaleString('en-IN');
}

function updateDateTime() {
    const lastUpdated = document.getElementById('lastUpdated');
    if (lastUpdated) {
        const now = new Date();
        lastUpdated.textContent = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }) + ', ' + now.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
