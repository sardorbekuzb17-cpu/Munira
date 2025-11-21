// Matnni formatlash: bosh harf katta, qolganlari kichik
function capitalizeText(text) {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// Har bir so'zning bosh harfini katta qilish
function capitalizeWords(text) {
    if (!text) return '';
    return text.split(' ').map(word => capitalizeText(word)).join(' ');
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Form submission handling for corruption report
document.getElementById('corruption-report').addEventListener('submit', function (e) {
    e.preventDefault();

    // Get form values
    const name = capitalizeText(this.querySelector('input[type="text"]').value);
    const email = this.querySelector('input[type="email"]').value;
    const message = capitalizeText(this.querySelector('textarea').value);

    // Diagrammani yangilash - anonim xabar
    updateNavoiyChart();

    // In a real application, you would send this data to a server
    // For now, we'll just show an alert
    alert(`Rahmat, ${name}! Sizning xabaringiz yuborildi. Tez orada siz bilan bog'lanamiz.`);

    // Reset form
    this.reset();
});

// Form submission handling for evidence form
document.getElementById('evidence-form').addEventListener('submit', function (e) {
    e.preventDefault();

    // Get form values
    const name = capitalizeText(this.querySelector('input[type="text"]').value);
    const email = this.querySelector('input[type="email"]').value;
    const description = capitalizeText(this.querySelector('textarea').value);
    const fileInput = document.getElementById('evidence-file');

    // Check if file is selected
    if (fileInput.files.length === 0) {
        alert("Iltimos, kamida bitta fayl (rasm, video yoki audio) tanlang!");
        return;
    }

    // Barcha fayllarni sanash
    let fileInfo = '';
    let fileTypes = [];
    for (let i = 0; i < fileInput.files.length; i++) {
        const file = fileInput.files[i];
        const fileType = file.type.split('/')[0]; // 'image', 'video', or 'audio'
        fileTypes.push(fileType);
    }

    const uniqueTypes = [...new Set(fileTypes)];
    const typeNames = uniqueTypes.map(type => {
        if (type === 'image') return 'rasm';
        if (type === 'video') return 'video';
        if (type === 'audio') return 'audio';
        return 'fayl';
    });

    fileInfo = `${fileInput.files.length} ta ${typeNames.join(', ')}`;

    // Diagrammani yangilash - anonim xabar
    updateNavoiyChart();

    // In a real application, you would upload this file to a server
    // For now, we'll just show an alert
    alert(`Rahmat, ${name}! Sizning ${fileInfo} faylingiz va tavsifingiz yuborildi. Tez orada siz bilan bog'lanamiz.`);

    // Reset form
    this.reset();
});

// Add animation to elements when they come into view
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animated');
        }
    });
}, observerOptions);

// Observe sections for animation
document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// Add animated class for CSS animations
const style = document.createElement('style');
style.textContent = `
    section {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease-out, transform 0.6s ease-out;
    }
    
    section.animated {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(style);

// Mobile menu toggle
const mobileMenuButton = document.createElement('button');
mobileMenuButton.innerHTML = '☰';
mobileMenuButton.classList.add('mobile-menu-button');
mobileMenuButton.setAttribute('aria-label', 'Toggle navigation menu');

const navLinks = document.querySelector('.nav-links');
const nav = document.querySelector('nav');

// Add mobile menu button to the navigation
nav.insertBefore(mobileMenuButton, navLinks);

// Toggle mobile menu
mobileMenuButton.addEventListener('click', () => {
    navLinks.classList.toggle('mobile-menu-active');
});

// Add mobile menu styles
const mobileStyle = document.createElement('style');
mobileStyle.textContent = `
    .mobile-menu-button {
        display: none;
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
    }
    
    @media (max-width: 768px) {
        .mobile-menu-button {
            display: block;
        }
        
        .nav-links {
            display: none;
            flex-direction: column;
            width: 100%;
            background-color: #34495e;
            position: absolute;
            top: 100%;
            left: 0;
            padding: 10px 0;
        }
        
        .nav-links.mobile-menu-active {
            display: flex;
        }
        
        .nav-links li {
            margin: 10px 0;
            text-align: center;
        }
    }
`;
document.head.appendChild(mobileStyle);

// Header scroll effect
let lastScrollPosition = 0;
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
    const currentScrollPosition = window.scrollY;

    if (currentScrollPosition > lastScrollPosition && currentScrollPosition > 100) {
        // Scrolling down
        header.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        header.style.transform = 'translateY(0)';
    }

    lastScrollPosition = currentScrollPosition;
});

// CTA button functionality
document.querySelector('.cta-button').addEventListener('click', () => {
    document.querySelector('#about').scrollIntoView({
        behavior: 'smooth'
    });
});

// Add staggered animations for process items when they come into view
const processSection = document.querySelector('#process');
if (processSection) {
    const processObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const items = entry.target.querySelectorAll('.animated-item');
                items.forEach((item, index) => {
                    setTimeout(() => {
                        item.style.animationPlayState = 'running';
                    }, index * 200);
                });
            }
        });
    }, { threshold: 0.1 });

    processObserver.observe(processSection);
}

// ============================================
// DIAGRAMMALAR UCHUN KOD
// ============================================

// Global chart obyekti
let navoiyChart = null;

// Diagrammani yangilash funksiyasi
function updateNavoiyChart(districtIndex = null) {
    if (navoiyChart) {
        // Agar tuman ko'rsatilmagan bo'lsa, G'ozg'on (Anonim) ni oshirish
        if (districtIndex === null) {
            districtIndex = chartData.navoiyDistricts.values.length - 1;
        }

        // Tanlangan tuman qiymatini oshirish
        chartData.navoiyDistricts.values[districtIndex]++;

        // Diagrammani yangilash
        navoiyChart.data.datasets[0].data = chartData.navoiyDistricts.values;
        navoiyChart.update();

        const districtName = chartData.navoiyDistricts.labels[districtIndex];
        console.log(districtName + " xabarlar soni: " + chartData.navoiyDistricts.values[districtIndex]);

        console.log("G'ozg'on (Anonim) xabarlar soni: " + chartData.navoiyDistricts.values[anonimIndex]);
    }
}

// Diagramma konfiguratsiyasi
const chartConfig = {
    colors: {
        primary: '#3498db',
        secondary: '#2c3e50',
        danger: '#e74c3c',
        success: '#27ae60',
        warning: '#f39c12'
    },
    animation: {
        duration: 1500,
        easing: 'easeInOutQuart'
    }
};

// Diagramma ma'lumotlari
const chartData = {
    economicImpact: {
        labels: ['Rivojlanayotgan', 'Rivojlangan', 'O\'rta daromadli'],
        values: [50, 20, 35],
        unit: '%'
    },
    corruptionTypes: {
        labels: ['Pora', 'Embezzlement', 'Nepotizm', 'Boshqalar'],
        values: [40, 30, 20, 10],
        unit: '%'
    },
    yearlyTrend: {
        labels: ['2019', '2020', '2021', '2022', '2023', '2024'],
        values: [120, 110, 95, 85, 70, 60],
        unit: 'holat'
    },
    navoiyDistricts: {
        labels: [
            'Navoiy shahri',
            'Zarafshon shahri',
            'Karmana tumani',
            'Qiziltepa tumani',
            'Xatirchi tumani',
            'Navbahor tumani',
            'Nurota tumani',
            'Tomdi tumani',
            'Uchquduq tumani',
            'Konimex tumani',
            'Kyzylkum tumani',
            'Zarafshon tumani',
            "G'ozg'on"
        ],
        values: [15, 12, 10, 8, 7, 9, 6, 8, 11, 5, 4, 5, 35],
        unit: 'holat'
    }
};


// Bar Chart: Iqtisodiy ta'sir
function createEconomicImpactChart() {
    const ctx = document.getElementById('economicImpactChart');
    if (!ctx) return null;

    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.economicImpact.labels,
            datasets: [{
                label: 'Iqtisodiy yo\'qotish (%)',
                data: chartData.economicImpact.values,
                backgroundColor: [
                    chartConfig.colors.danger,
                    chartConfig.colors.success,
                    chartConfig.colors.warning
                ],
                borderColor: [
                    chartConfig.colors.danger,
                    chartConfig.colors.success,
                    chartConfig.colors.warning
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: chartConfig.animation,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (context) {
                            return context.dataset.label + ': ' + context.parsed.y + '%';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 60,
                    ticks: {
                        callback: function (value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}


// Pie Chart: Korrupsiya turlari
function createCorruptionTypesChart() {
    const ctx = document.getElementById('corruptionTypesChart');
    if (!ctx) return null;

    return new Chart(ctx, {
        type: 'pie',
        data: {
            labels: chartData.corruptionTypes.labels,
            datasets: [{
                data: chartData.corruptionTypes.values,
                backgroundColor: [
                    chartConfig.colors.danger,
                    chartConfig.colors.warning,
                    chartConfig.colors.primary,
                    chartConfig.colors.secondary
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: chartConfig.animation,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}


// Pie Chart: Navoiy viloyati tumanlari
function createNavoiyDistrictsChart() {
    const ctx = document.getElementById('navoiyDistrictsChart');
    if (!ctx) return null;

    navoiyChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: chartData.navoiyDistricts.labels,
            datasets: [{
                data: chartData.navoiyDistricts.values,
                backgroundColor: [
                    '#e74c3c',  // Qizil - Navoiy shahri
                    '#3498db',  // Ko'k - Zarafshon shahri
                    '#2ecc71',  // Yashil - Karmana
                    '#f39c12',  // To'q sariq - Qiziltepa
                    '#9b59b6',  // Binafsha - Xatirchi
                    '#1abc9c',  // Turkuaz - Navbahor
                    '#e67e22',  // Apelsin - Nurota
                    '#34495e',  // Kulrang-ko'k - Tomdi
                    '#16a085',  // To'q turkuaz - Uchquduq
                    '#c0392b',  // To'q qizil - Konimex
                    '#8e44ad',  // To'q binafsha - Kyzylkum
                    '#27ae60',  // To'q yashil - Zarafshon tumani
                    '#95a5a6'   // Kulrang - Anonim
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: chartConfig.animation,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 10,
                        font: {
                            size: 11
                        },
                        boxWidth: 15,
                        generateLabels: function (chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map((label, i) => {
                                    const value = data.datasets[0].data[i];
                                    return {
                                        text: `${label}: ${value}`,
                                        fillStyle: data.datasets[0].backgroundColor[i],
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (context) {
                            return context.label + ': ' + context.parsed + ' holat';
                        }
                    }
                },
                datalabels: {
                    color: '#fff',
                    font: {
                        weight: 'bold',
                        size: 14
                    },
                    formatter: (value, context) => {
                        return value;
                    }
                }
            }
        }
    });

    return navoiyChart;
}

// Line Chart: Yillik trend
function createYearlyTrendChart() {
    const ctx = document.getElementById('yearlyTrendChart');
    if (!ctx) return null;

    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.yearlyTrend.labels,
            datasets: [{
                label: 'Korrupsiya holatlari',
                data: chartData.yearlyTrend.values,
                borderColor: chartConfig.colors.primary,
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 5,
                pointBackgroundColor: chartConfig.colors.primary,
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: chartConfig.animation,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        label: function (context) {
                            return context.dataset.label + ': ' + context.parsed.y + ' holat';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return value + ' holat';
                        }
                    }
                }
            }
        }
    });
}


// ============================================
// FLOWCHART INTERAKTIV FUNKSIYALARI
// ============================================

// Flowchart bosqichlarini boshqarish
function initFlowchart() {
    const steps = document.querySelectorAll('.flow-step');

    if (steps.length === 0) return;

    steps.forEach(step => {
        step.addEventListener('click', function () {
            // Barcha steplardan active klassini olib tashlash
            steps.forEach(s => s.classList.remove('active'));

            // Bosilgan stepga active qo'shish
            this.classList.add('active');

            // Qo'shimcha ma'lumot ko'rsatish
            showStepDetails(this.dataset.step);
        });
    });
}


// Bosqich tafsilotlarini ko'rsatish
function showStepDetails(stepNumber) {
    const details = {
        '1': 'Korrupsiya faktini kuzatganingizda, xavfsizligingizni ta\'minlang va vaziyatni diqqat bilan kuzating.',
        '2': 'Rasm, video, hujjat va boshqa dalillarni xavfsiz joyda saqlang. Sana va vaqtni qayd eting.',
        '3': 'Rasmiy kanallarga murojaat qiling. Anonim xabar berish imkoniyati mavjud.',
        '4': 'Tegishli organlar tekshiruv o\'tkazadi. Jarayon davomida sizning xavfsizligingiz ta\'minlanadi.'
    };

    if (details[stepNumber]) {
        alert(details[stepNumber]);
    }
}


// ============================================
// LAZY LOADING VA PERFORMANCE
// ============================================

// Lazy loading bilan diagrammalarni yuklash
function setupLazyLoading() {
    const chartsSection = document.querySelector('.charts-section');

    if (!chartsSection) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Diagrammalarni yaratish
                initializeCharts();

                // Observer to'xtatish (bir marta yuklash)
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '50px'
    });

    observer.observe(chartsSection);
}


// Barcha diagrammalarni yaratish
function initializeCharts() {
    try {
        // Chart.js mavjudligini tekshirish
        if (typeof Chart === 'undefined') {
            throw new Error('Chart.js kutubxonasi yuklanmadi');
        }

        // Har bir diagrammani yaratish
        const charts = {
            economic: createEconomicImpactChart(),
            types: createCorruptionTypesChart(),
            trend: createYearlyTrendChart(),
            navoiy: createNavoiyDistrictsChart()
        };

        console.log('Diagrammalar muvaffaqiyatli yaratildi');
        return charts;
    } catch (error) {
        console.error('Diagramma yaratishda xatolik:', error);
        showChartError();
        return null;
    }
}


// ============================================
// ERROR HANDLING
// ============================================

// Canvas elementini tekshirish
function validateCanvasElement(canvasId) {
    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        console.error(`Canvas element topilmadi: ${canvasId}`);
        return false;
    }

    if (!(canvas instanceof HTMLCanvasElement)) {
        console.error(`Element canvas emas: ${canvasId}`);
        return false;
    }

    return true;
}


// Xatolik xabarini ko'rsatish
function showChartError() {
    const chartsSection = document.querySelector('.charts-section');
    if (chartsSection) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = 'padding: 20px; background-color: #f8d7da; color: #721c24; border-radius: 5px; text-align: center; margin: 20px 0;';
        errorDiv.innerHTML = '<p>Diagrammalarni yuklashda xatolik yuz berdi. Iltimos, sahifani yangilang.</p>';

        const chartsGrid = chartsSection.querySelector('.charts-grid');
        if (chartsGrid) {
            chartsGrid.innerHTML = '';
            chartsGrid.appendChild(errorDiv);
        }
    }
}


// ============================================
// ASOSIY INITIALIZATION
// ============================================

// Sahifa yuklanganda barcha funksiyalarni ishga tushirish
document.addEventListener('DOMContentLoaded', function () {
    // Flowchart interaktivligini ishga tushirish
    initFlowchart();

    // Lazy loading bilan diagrammalarni yuklash
    setupLazyLoading();

    // Tuman selectiga sonlarni qo'shish funksiyasi
    function updateDistrictSelectCounts() {
        const districtSelect = document.getElementById('district-select');
        if (districtSelect && chartData.navoiyDistricts) {
            const options = districtSelect.querySelectorAll('option[value]');
            options.forEach((option, index) => {
                if (option.value !== '') {
                    const districtIndex = parseInt(option.value);
                    const count = chartData.navoiyDistricts.values[districtIndex];
                    const districtName = chartData.navoiyDistricts.labels[districtIndex];
                    option.textContent = `${districtName} (${count})`;
                }
            });
        }
    }

    // Anonim so'rovnoma formasi
    const anonymousForm = document.getElementById('anonymous-report-form');
    if (anonymousForm) {
        // Dastlab sonlarni ko'rsatish
        setTimeout(updateDistrictSelectCounts, 500);

        anonymousForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const districtSelect = document.getElementById('district-select');
            const messageInput = document.getElementById('anonymous-message');
            const message = capitalizeText(messageInput.value);
            const districtIndex = parseInt(districtSelect.value);
            const districtName = chartData.navoiyDistricts.labels[districtIndex];

            // Diagrammani yangilash
            updateNavoiyChart(districtIndex);

            // Select optionlarini yangilash
            updateDistrictSelectCounts();

            // Xabar ko'rsatish
            alert(`Rahmat! Sizning anonim xabaringiz qabul qilindi.\nTuman: ${districtName}`);

            // Formani tozalash
            this.reset();
        });
    }

    console.log('Diagramma komponentlari tayyor');
});


// ============================================
// AI YURIST MASLAHATCHI
// ============================================

// OpenAI API konfiguratsiyasi
// MUHIM: Bu yerga o'z OpenAI API kalitingizni qo'ying: https://platform.openai.com/api-keys
const OPENAI_API_KEY = 'sk-proj-YOUR_API_KEY_HERE';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// ChatGPT dan javob olish
async function getChatGPTResponse(question) {
    // Agar API kalit yo'q bo'lsa, lokal javobdan foydalanish
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'sk-proj-YOUR_API_KEY_HERE') {
        return getLocalResponse(question);
    }

    try {
        const response = await fetch(OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'Siz professional yuristsiz. O\'zbekiston qonunlari, korrupsiya, huquq va yuridik masalalar bo\'yicha maslahat berasiz. Javoblaringiz qisqa, aniq va foydali bo\'lishi kerak. O\'zbek tilida javob bering.'
                    },
                    {
                        role: 'user',
                        content: question
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            throw new Error('API xatolik qaytardi');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('ChatGPT xatolik:', error);
        return getLocalResponse(question);
    }
}

// Lokal javoblar (API ishlamasa yoki kalit bo'lmasa)
function getLocalResponse(question) {
    const lowerQuestion = question.toLowerCase();

    if (lowerQuestion.includes('korrupsiya') || lowerQuestion.includes('korruptsiya')) {
        return "Korrupsiya - bu davlat xizmatchisi yoki mansabdor shaxs tomonidan o'z lavozim vakolatlaridan shaxsiy manfaat olish maqsadida suiiste'mol qilish. O'zbekiston Respublikasi Jinoyat kodeksining 210-moddasi bo'yicha korrupsiya uchun jazoni nazarda tutadi.";
    } else if (lowerQuestion.includes('pora') || lowerQuestion.includes('pul') || lowerQuestion.includes('talab')) {
        return "Pora berish yoki olish jinoyat hisoblanadi. Agar sizdan pora talab qilinsa: 1) Rad eting, 2) Dalillarni yig'ing (audio, video), 3) Prokuraturaga yoki maxsus korrupsiyaga qarshi organlariga murojaat qiling. Siz himoyalanasiz!";
    } else if (lowerQuestion.includes('huquq') || lowerQuestion.includes('himoya')) {
        return "Har bir fuqaro o'z huquqlarini himoya qilish huquqiga ega. Agar huquqlaringiz buzilgan bo'lsa, sudga murojaat qilishingiz, advokatdan yordam olishingiz mumkin.";
    } else if (lowerQuestion.includes('shikoyat') || lowerQuestion.includes('ariza') || lowerQuestion.includes('murojaat')) {
        return "Shikoyat yuborish uchun: 1) Yozma ariza tayyorlang, 2) Dalillarni biriktiring, 3) Tegishli organga topshiring. Javob 30 kun ichida berilishi kerak.";
    } else {
        return "Savolingiz bo'yicha aniqroq ma'lumot bering. Men sizga korrupsiya, huquq, shikoyat va boshqa yuridik masalalar bo'yicha yordam bera olaman.";
    }
}

// Xabar qo'shish
function addMessage(text, isUser = false) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = isUser ? 'user-message' : 'bot-message';

    const label = isUser ? 'Siz' : 'AI Yurist';
    messageDiv.innerHTML = `<strong>${label}:</strong> ${text}`;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// AI Yurist initialization
document.addEventListener('DOMContentLoaded', function () {
    const sendBtn = document.getElementById('send-question');
    const userInput = document.getElementById('user-question');

    if (sendBtn && userInput) {
        sendBtn.addEventListener('click', function () {
            const question = capitalizeText(userInput.value.trim());

            if (question === '') {
                alert('Iltimos, savolingizni yozing!');
                return;
            }

            // Foydalanuvchi savolini ko'rsatish
            addMessage(question, true);

            // Input tozalash
            userInput.value = '';

            // AI javobini ko'rsatish (1 soniya kechikish bilan)
            setTimeout(() => {
                const response = analyzeQuestion(question);
                addMessage(response, false);
            }, 1000);
        });

        // Enter tugmasi bilan yuborish
        userInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendBtn.click();
            }
        });
    }
});


// ============================================
// AI FAKE DETECTION
// ============================================

// Fake detection initialization
document.addEventListener('DOMContentLoaded', function () {
    const detectionFile = document.getElementById('detection-file');
    const uploadArea = document.getElementById('upload-area');
    const detectionResult = document.getElementById('detection-result');
    const resetBtn = document.getElementById('reset-detection');

    if (detectionFile) {
        detectionFile.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (file) {
                analyzeFile(file);
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', function () {
            detectionResult.style.display = 'none';
            uploadArea.style.display = 'block';
            detectionFile.value = '';
        });
    }
});

// Faylni tahlil qilish
function analyzeFile(file) {
    const uploadArea = document.getElementById('upload-area');
    const detectionResult = document.getElementById('detection-result');
    const resultDetails = document.getElementById('result-details');

    // Upload area yashirish, result ko'rsatish
    uploadArea.style.display = 'none';
    detectionResult.style.display = 'block';
    resultDetails.innerHTML = '<p>⏳ Tahlil qilinmoqda... Iltimos kuting.</p>';

    // Simulyatsiya - real AI API bilan almashtirish mumkin
    setTimeout(() => {
        const score = Math.floor(Math.random() * 100);
        const scoreCircle = document.getElementById('score-circle');
        const scoreValue = document.getElementById('score-value');
        const scoreLabel = document.getElementById('score-label');

        scoreValue.textContent = score + '%';

        let status, details, className;

        if (score >= 70) {
            status = 'Haqiqiy';
            className = 'authentic';
            details = `
                <p><strong>✅ Natija:</strong> Fayl haqiqiy ko'rinadi</p>
                <p><strong>📊 Ishonch darajasi:</strong> ${score}%</p>
                <p><strong>🔍 Tahlil:</strong> Manipulyatsiya belgilari topilmadi</p>
                <p><strong>💡 Tavsiya:</strong> Fayl ishonchli ko'rinadi</p>
            `;
        } else if (score >= 40) {
            status = 'Shubhali';
            className = 'suspicious';
            details = `
                <p><strong>⚠️ Natija:</strong> Fayl shubhali</p>
                <p><strong>📊 Ishonch darajasi:</strong> ${score}%</p>
                <p><strong>🔍 Tahlil:</strong> Ba'zi manipulyatsiya belgilari aniqlandi</p>
                <p><strong>💡 Tavsiya:</strong> Qo'shimcha tekshiruv talab qilinadi</p>
            `;
        } else {
            status = 'Soxta';
            className = 'fake';
            details = `
                <p><strong>❌ Natija:</strong> Fayl soxta yoki manipulyatsiya qilingan</p>
                <p><strong>📊 Ishonch darajasi:</strong> ${score}%</p>
                <p><strong>🔍 Tahlil:</strong> Kuchli manipulyatsiya belgilari topildi</p>
                <p><strong>💡 Tavsiya:</strong> Bu faylga ishonmaslik tavsiya etiladi</p>
            `;
        }

        scoreCircle.className = 'score-circle ' + className;
        scoreLabel.textContent = status;
        resultDetails.innerHTML = details;

    }, 2000);
}


// ============================================
// BLOCKCHAIN DALIL SAQLASH
// ============================================

// SHA-256 hash yaratish (oddiy simulyatsiya)
function generateHash(data) {
    const timestamp = Date.now();
    const randomPart = Math.random().toString(36).substring(2, 15);
    const hash = '0x' + btoa(data + timestamp + randomPart).substring(0, 64);
    return hash;
}

// Hash nusxa olish
function copyHash() {
    const hashCode = document.getElementById('hash-code').textContent;
    navigator.clipboard.writeText(hashCode).then(() => {
        alert('Hash kod nusxalandi!');
    });
}

// Blockchain form initialization
document.addEventListener('DOMContentLoaded', function () {
    const blockchainForm = document.getElementById('blockchain-form');

    if (blockchainForm) {
        blockchainForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const fileInput = document.getElementById('blockchain-file');
            const description = capitalizeText(document.getElementById('blockchain-description').value);

            if (fileInput.files.length === 0) {
                alert('Iltimos, fayl yuklang!');
                return;
            }

            const file = fileInput.files[0];
            const fileName = file.name;
            const fileSize = (file.size / 1024 / 1024).toFixed(2);

            // Hash yaratish
            const hashData = fileName + description + Date.now();
            const hashCode = generateHash(hashData);

            // Natijani ko'rsatish
            const blockchainResult = document.getElementById('blockchain-result');
            const hashCodeElement = document.getElementById('hash-code');

            hashCodeElement.textContent = hashCode;
            blockchainResult.style.display = 'block';

            // Formani tozalash
            this.reset();

            // Console log (real blockchain da bu yerda API call bo'ladi)
            console.log('Blockchain ga saqlandi:', {
                hash: hashCode,
                fileName: fileName,
                fileSize: fileSize + ' MB',
                description: description,
                timestamp: new Date().toISOString()
            });
        });
    }
});
