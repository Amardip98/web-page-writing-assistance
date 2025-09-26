// Analytics functionality for Personal Writing Assistant
document.addEventListener('DOMContentLoaded', function() {
    const timeRangeSelect = document.getElementById('timeRange');
    const progressChart = document.getElementById('progressChart');
    const categoryChart = document.getElementById('categoryChart');
    const chartButtons = document.querySelectorAll('.chart-btn');

    let progressChartInstance = null;
    let categoryChartInstance = null;
    let currentChartType = 'words';

    // Generate sample analytics data
    function generateAnalyticsData(days = 30) {
        const data = {
            dates: [],
            words: [],
            time: [],
            documents: [],
            categories: {
                academic: 0,
                business: 0,
                creative: 0,
                personal: 0
            }
        };

        const today = new Date();
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            data.dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            // Generate realistic data with some variation
            const baseWords = 200 + Math.random() * 800;
            const baseTime = 0.5 + Math.random() * 3;
            const baseDocs = Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0;
            
            data.words.push(Math.floor(baseWords));
            data.time.push(Math.round(baseTime * 10) / 10);
            data.documents.push(baseDocs);
        }

        // Generate category data
        data.categories.academic = Math.floor(Math.random() * 15) + 5;
        data.categories.business = Math.floor(Math.random() * 12) + 3;
        data.categories.creative = Math.floor(Math.random() * 20) + 8;
        data.categories.personal = Math.floor(Math.random() * 10) + 2;

        return data;
    }

    // Update overview cards with real data
    function updateOverviewCards(data) {
        const totalWords = data.words.reduce((sum, words) => sum + words, 0);
        const totalTime = data.time.reduce((sum, time) => sum + time, 0);
        const totalDocs = data.documents.reduce((sum, docs) => sum + docs, 0);
        const accuracy = 92 + Math.random() * 6; // 92-98%

        // Update cards with proper formatting
        document.getElementById('totalDocuments').textContent = totalDocs.toString();
        document.getElementById('totalWords').textContent = totalWords.toLocaleString();
        document.getElementById('totalTime').textContent = `${Math.floor(totalTime)}h ${Math.floor((totalTime % 1) * 60)}m`;
        document.getElementById('accuracy').textContent = `${accuracy.toFixed(1)}%`;

        // Update change indicators (simulate weekly changes)
        const weeklyWords = data.words.slice(-7).reduce((sum, words) => sum + words, 0);
        const weeklyDocs = data.documents.slice(-7).reduce((sum, docs) => sum + docs, 0);
        const weeklyTime = data.time.slice(-7).reduce((sum, time) => sum + time, 0);

        // Update change indicators with proper selectors
        const docsCard = document.querySelector('#totalDocuments').closest('.overview-card');
        const wordsCard = document.querySelector('#totalWords').closest('.overview-card');
        const timeCard = document.querySelector('#totalTime').closest('.overview-card');
        const accuracyCard = document.querySelector('#accuracy').closest('.overview-card');
        
        if (docsCard) docsCard.querySelector('.card-change').textContent = `+${weeklyDocs} this week`;
        if (wordsCard) wordsCard.querySelector('.card-change').textContent = `+${weeklyWords.toLocaleString()} this week`;
        if (timeCard) timeCard.querySelector('.card-change').textContent = `+${Math.floor(weeklyTime)}h ${Math.floor((weeklyTime % 1) * 60)}m this week`;
        if (accuracyCard) accuracyCard.querySelector('.card-change').textContent = `+2.1% this week`;
    }

    // Create progress chart
    function createProgressChart(data, type = 'words') {
        const ctx = progressChart.getContext('2d');
        
        if (progressChartInstance) {
            progressChartInstance.destroy();
        }

        const datasets = {
            words: {
                label: 'Words Written',
                data: data.words,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4
            },
            time: {
                label: 'Writing Time (hours)',
                data: data.time,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4
            },
            documents: {
                label: 'Documents Created',
                data: data.documents,
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                stepped: true
            }
        };

        progressChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.dates,
                datasets: [datasets[type]]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#f3f4f6'
                        }
                    },
                    x: {
                        grid: {
                            color: '#f3f4f6'
                        }
                    }
                },
                elements: {
                    point: {
                        radius: 4,
                        hoverRadius: 6
                    }
                }
            }
        });
    }

    // Create category chart
    function createCategoryChart(data) {
        const ctx = categoryChart.getContext('2d');
        
        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }

        const categories = Object.keys(data.categories);
        const values = Object.values(data.categories);
        const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

        categoryChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories.map(cat => cat.charAt(0).toUpperCase() + cat.slice(1)),
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    // Update habits section with dynamic data
    function updateHabitsSection(data) {
        // Calculate most productive day
        const dayTotals = {};
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        data.dates.forEach((date, index) => {
            const dayIndex = new Date(date + ', 2024').getDay();
            const dayName = dayNames[dayIndex];
            if (!dayTotals[dayName]) dayTotals[dayName] = 0;
            dayTotals[dayName] += data.words[index];
        });

        const mostProductiveDay = Object.entries(dayTotals).reduce((a, b) => 
            dayTotals[a[0]] > dayTotals[b[0]] ? a : b
        );

        // Update habit cards
        const habitCards = document.querySelectorAll('.habit-card');
        if (habitCards.length >= 4) {
            habitCards[0].querySelector('.habit-value').textContent = mostProductiveDay[0];
            habitCards[0].querySelector('.habit-detail').textContent = `Average ${Math.floor(mostProductiveDay[1] / 4)} words`;
            
            // Peak writing time (simulated)
            const peakHours = ['9:00 AM', '10:00 AM', '2:00 PM', '7:00 PM'];
            const randomPeak = peakHours[Math.floor(Math.random() * peakHours.length)];
            habitCards[1].querySelector('.habit-value').textContent = randomPeak;
            
            // Current streak (simulated)
            const streak = Math.floor(Math.random() * 20) + 5;
            habitCards[2].querySelector('.habit-value').textContent = `${streak} days`;
            
            // Best month (simulated)
            const months = ['January', 'February', 'March', 'April', 'May', 'June'];
            const bestMonth = months[Math.floor(Math.random() * months.length)];
            const bestMonthWords = Math.floor(Math.random() * 5000) + 5000;
            habitCards[3].querySelector('.habit-value').textContent = `${bestMonth} 2024`;
            habitCards[3].querySelector('.habit-detail').textContent = `${bestMonthWords.toLocaleString()} words`;
        }
    }

    // Update quality insights
    function updateQualityInsights() {
        const insights = [
            { label: 'Average Sentence Length', value: (15 + Math.random() * 10).toFixed(1) + ' words', score: 70 + Math.random() * 25 },
            { label: 'Readability Score', value: (7 + Math.random() * 2).toFixed(1) + '/10', score: 70 + Math.random() * 25 },
            { label: 'Vocabulary Diversity', value: (6 + Math.random() * 3).toFixed(1) + '/10', score: 60 + Math.random() * 30 },
            { label: 'Grammar Accuracy', value: (90 + Math.random() * 8).toFixed(1) + '%', score: 90 + Math.random() * 8 }
        ];

        const insightItems = document.querySelectorAll('.insight-item');
        insights.forEach((insight, index) => {
            if (insightItems[index]) {
                const item = insightItems[index];
                item.querySelector('.metric-value').textContent = insight.value;
                item.querySelector('.bar-fill').style.width = insight.score + '%';
                
                // Update status based on score
                const status = item.querySelector('.metric-status');
                if (insight.score >= 85) {
                    status.textContent = 'Excellent';
                    status.className = 'metric-status excellent';
                } else if (insight.score >= 70) {
                    status.textContent = 'Good';
                    status.className = 'metric-status good';
                } else {
                    status.textContent = 'Needs Improvement';
                    status.className = 'metric-status needs-improvement';
                }
            }
        });
    }

    // Update recent activity
    function updateRecentActivity() {
        const activities = [
            {
                icon: 'fas fa-file-alt',
                title: 'Completed "Research Paper Draft"',
                detail: `${Math.floor(Math.random() * 2000) + 1500} words • ${Math.floor(Math.random() * 5) + 1} hours ago`,
                badge: 'Academic'
            },
            {
                icon: 'fas fa-spell-check',
                title: 'Grammar check completed',
                detail: `${Math.floor(Math.random() * 20) + 5} corrections made • ${Math.floor(Math.random() * 8) + 2} hours ago`,
                badge: 'Grammar'
            },
            {
                icon: 'fas fa-edit',
                title: 'Started "Blog Post Ideas"',
                detail: `${Math.floor(Math.random() * 1000) + 500} words • Yesterday`,
                badge: 'Creative'
            }
        ];

        const activityList = document.querySelector('.activity-list');
        if (activityList) {
            activityList.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <h4>${activity.title}</h4>
                        <p>${activity.detail}</p>
                    </div>
                    <div class="activity-stats">
                        <span class="stat-badge">${activity.badge}</span>
                    </div>
                </div>
            `).join('');
        }
    }

    // Load and display analytics
    function loadAnalytics(days = 30) {
        const data = generateAnalyticsData(days);
        
        updateOverviewCards(data);
        createProgressChart(data, currentChartType);
        createCategoryChart(data);
        updateHabitsSection(data);
        updateQualityInsights();
        updateRecentActivity();
    }

    // Event listeners
    if (timeRangeSelect) {
        timeRangeSelect.addEventListener('change', function() {
            const days = parseInt(this.value);
            loadAnalytics(days);
        });
    }

    chartButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Update active button
            chartButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update chart
            currentChartType = this.getAttribute('data-chart');
            const days = parseInt(timeRangeSelect?.value || 30);
            const data = generateAnalyticsData(days);
            createProgressChart(data, currentChartType);
        });
    });

    // Animate counters on page load
    function animateCounters() {
        const counters = document.querySelectorAll('.card-value');
        
        counters.forEach(counter => {
            const target = counter.textContent.replace(/[^\d]/g, '');
            if (target && !isNaN(target)) {
                const targetNum = parseInt(target);
                const increment = targetNum / 50;
                let current = 0;
                
                const updateCounter = () => {
                    if (current < targetNum) {
                        current += increment;
                        const displayValue = Math.ceil(current);
                        counter.textContent = counter.textContent.replace(/\d+/, displayValue.toLocaleString());
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = counter.textContent.replace(/\d+/, targetNum.toLocaleString());
                    }
                };
                
                updateCounter();
            }
        });
    }

    // Initialize analytics
    loadAnalytics();
    
    // Animate counters after a short delay
    setTimeout(animateCounters, 500);

    // Add some CSS for the quality insights status colors
    const style = document.createElement('style');
    style.textContent = `
        .metric-status.excellent { color: #10b981; }
        .metric-status.good { color: #6366f1; }
        .metric-status.needs-improvement { color: #f59e0b; }
        .checking-animation {
            text-align: center;
            padding: 2rem;
            color: #6b7280;
        }
        .checking-animation i {
            font-size: 2rem;
            margin-bottom: 1rem;
            display: block;
        }
        .no-errors {
            text-align: center;
            padding: 3rem;
            color: #10b981;
        }
        .no-errors i {
            font-size: 3rem;
            margin-bottom: 1rem;
            display: block;
        }
        .stat-badge {
            background: #f3f4f6;
            color: #6b7280;
            padding: 0.25rem 0.75rem;
            border-radius: 1rem;
            font-size: 0.8rem;
            font-weight: 500;
        }
    `;
    document.head.appendChild(style);

    console.log('Analytics functionality initialized');
});
