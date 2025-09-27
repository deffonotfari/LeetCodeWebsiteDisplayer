// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadStatistics();
    setupTabs();
});

async function loadStatistics() {
    try {
        const response = await fetch('data/stats.json');
        if (!response.ok) throw new Error('Failed to load stats');
        const stats = await response.json();

        const activeLanguages = Object.entries(stats.languages)
            .filter(([_, count]) => count > 0)
            .reduce((acc, [lang, count]) => {
                acc[lang] = count;
                return acc;
            }, {});

        const languageData = {
            labels: Object.keys(activeLanguages),
            datasets: [{
                data: Object.values(activeLanguages),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                    '#9966FF', '#FF9F40', '#8AC24A', '#FF5252'
                ],
                hoverOffset: 4
            }]
        };

        const sortedTopics = Object.entries(stats.topics)
            .sort((a, b) => b[1] - a[1])

        const topicData = {
            labels: sortedTopics.map(t => t[0]),
            datasets: [{
                label: 'Problems Count',
                data: sortedTopics.map(t => t[1]),
                backgroundColor: 'rgba(54, 162, 235, 0.7)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        };

        renderCharts(languageData, topicData);
    } catch (error) {
        console.error('Error:', error);
        document.querySelector('.stats-container').innerHTML = `
            <div class="error-message">
                <p>Failed to load statistics. Please run the generator script.</p>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function setupTabs() {
    const buttons = document.querySelectorAll('.tab-button');
    const charts = document.querySelectorAll('.chart-container');

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and charts
            buttons.forEach(btn => btn.classList.remove('active'));
            charts.forEach(chart => chart.classList.remove('active'));

            // Add active class to clicked button and corresponding chart
            button.classList.add('active');
            const targetChart = document.getElementById(button.dataset.target);
            if (targetChart) targetChart.classList.add('active');
        });
    });

    // Activate first tab by default if none are active
    if (!document.querySelector('.tab-button.active')) {
        buttons[0].click();
    }
}

function renderCharts(languageData, topicData) {
    // Language Chart (Pie/Doughnut)
    const languageCtx = document.getElementById('languageChart');
    if (languageCtx) {
        new Chart(languageCtx, {
            type: 'doughnut',
            data: languageData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            boxWidth: 12, 
                            padding: 20,
                            font: {
                                size: 14 
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '65%', 
                aspectRatio: 1.5 
            }
        });
    }

    // Topic Chart (Horizontal Bar)
    const topicCtx = document.getElementById('topicChart');
    if (topicCtx) {
        new Chart(topicCtx, {
            type: 'bar',
            data: topicData,
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { 
                        beginAtZero: true, 
                        ticks: { 
                            stepSize: 1,
                            font: {
                                size: 14 
                            }
                        }
                    },
                    y: {
                        ticks: {
                            font: {
                                size: 14 
                            }
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.parsed.x} problems`;
                            }
                        }
                    }
                },
                aspectRatio: 1.2 
            }
        });
    }
}