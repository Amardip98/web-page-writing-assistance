// Main JavaScript file for Personal Writing Assistant
// Handles navigation, common functionality, and animations

document.addEventListener('DOMContentLoaded', function() {
    // Mobile navigation toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Animated counters for stats
    const animateCounters = () => {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const increment = target / 100;
            let current = 0;
            
            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    counter.textContent = Math.ceil(current);
                    setTimeout(updateCounter, 20);
                } else {
                    counter.textContent = target;
                }
            };
            
            updateCounter();
        });
    };

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                
                // Trigger counter animation for stats section
                if (entry.target.classList.contains('stats')) {
                    animateCounters();
                }
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.feature-card, .stats, .overview-card');
    animatedElements.forEach(el => observer.observe(el));

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Local Storage utilities
    window.WriteAssist = {
        // Save data to localStorage
        saveData: function(key, data) {
            try {
                localStorage.setItem(`writeassist_${key}`, JSON.stringify(data));
                return true;
            } catch (error) {
                console.error('Error saving data:', error);
                return false;
            }
        },

        // Load data from localStorage
        loadData: function(key) {
            try {
                const data = localStorage.getItem(`writeassist_${key}`);
                return data ? JSON.parse(data) : null;
            } catch (error) {
                console.error('Error loading data:', error);
                return null;
            }
        },

        // Remove data from localStorage
        removeData: function(key) {
            try {
                localStorage.removeItem(`writeassist_${key}`);
                return true;
            } catch (error) {
                console.error('Error removing data:', error);
                return false;
            }
        },

        // Generate unique ID
        generateId: function() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2);
        },

        // Format date
        formatDate: function(date) {
            return new Intl.DateTimeFormat('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).format(date);
        },

        // Word count utility
        countWords: function(text) {
            if (!text || typeof text !== 'string') return 0;
            return text.trim().split(/\s+/).filter(word => word.length > 0).length;
        },

        // Character count utility
        countCharacters: function(text) {
            return text ? text.length : 0;
        },

        // Paragraph count utility
        countParagraphs: function(text) {
            if (!text || typeof text !== 'string') return 0;
            return text.trim().split(/\n\s*\n/).filter(para => para.trim().length > 0).length;
        },

        // Reading time estimation (average 200 words per minute)
        estimateReadingTime: function(text) {
            const words = this.countWords(text);
            const minutes = Math.ceil(words / 200);
            return minutes;
        },

        // Enhanced grammar and spell check
        checkGrammar: function(text) {
            const errors = [];
            let errorId = 0;
            
            // Common spelling errors
            const spellingErrors = [
                { pattern: /\bteh\b/gi, suggestion: 'the', type: 'spelling' },
                { pattern: /\brecieve\b/gi, suggestion: 'receive', type: 'spelling' },
                { pattern: /\boccured\b/gi, suggestion: 'occurred', type: 'spelling' },
                { pattern: /\bseperate\b/gi, suggestion: 'separate', type: 'spelling' },
                { pattern: /\bdefinately\b/gi, suggestion: 'definitely', type: 'spelling' },
                { pattern: /\bwether\b/gi, suggestion: 'whether', type: 'spelling' },
                { pattern: /\bwich\b/gi, suggestion: 'which', type: 'spelling' },
                { pattern: /\bshoudl\b/gi, suggestion: 'should', type: 'spelling' },
                { pattern: /\bwoudl\b/gi, suggestion: 'would', type: 'spelling' },
                { pattern: /\bcoudl\b/gi, suggestion: 'could', type: 'spelling' },
                { pattern: /\bfreind\b/gi, suggestion: 'friend', type: 'spelling' },
                { pattern: /\bbeleive\b/gi, suggestion: 'believe', type: 'spelling' },
                { pattern: /\bweather\s+(change|forecast|report)/gi, suggestion: 'weather $1', type: 'spelling' },
                { pattern: /\bhavn't\b/gi, suggestion: "haven't", type: 'spelling' },
                { pattern: /\bwasn't\b/gi, suggestion: "wasn't", type: 'spelling' },
                { pattern: /\bshipement\b/gi, suggestion: 'shipment', type: 'spelling' },
                { pattern: /\bbuyed\b/gi, suggestion: 'bought', type: 'spelling' }
            ];

            // Grammar errors
            const grammarErrors = [
                { pattern: /\byour\s+welcome\b/gi, suggestion: "you're welcome", type: 'grammar' },
                { pattern: /\bits\s+a\s+nice\s+day/gi, suggestion: "it's a nice day", type: 'grammar' },
                { pattern: /\bthey\s+was\b/gi, suggestion: 'they were', type: 'grammar' },
                { pattern: /\bhe\s+don't\b/gi, suggestion: "he doesn't", type: 'grammar' },
                { pattern: /\bshe\s+don't\b/gi, suggestion: "she doesn't", type: 'grammar' },
                { pattern: /\bit\s+don't\b/gi, suggestion: "it doesn't", type: 'grammar' },
                { pattern: /\bwe\s+was\b/gi, suggestion: 'we were', type: 'grammar' },
                { pattern: /\byou\s+was\b/gi, suggestion: 'you were', type: 'grammar' },
                { pattern: /\bI\s+seen\b/gi, suggestion: 'I saw', type: 'grammar' },
                { pattern: /\bI\s+done\b/gi, suggestion: 'I did', type: 'grammar' },
                { pattern: /\bcould\s+of\b/gi, suggestion: 'could have', type: 'grammar' },
                { pattern: /\bwould\s+of\b/gi, suggestion: 'would have', type: 'grammar' },
                { pattern: /\bshould\s+of\b/gi, suggestion: 'should have', type: 'grammar' },
                { pattern: /\btheir\s+is\b/gi, suggestion: 'there is', type: 'grammar' },
                { pattern: /\bthere\s+are\s+no\s+sense\b/gi, suggestion: 'there is no sense', type: 'grammar' },
                { pattern: /\bme\s+and\s+(\w+)\s+(is|are|was|were)\b/gi, suggestion: '$1 and I $2', type: 'grammar' }
            ];

            // Word usage errors
            const usageErrors = [
                { pattern: /\baffect\s+(on|upon)\b/gi, suggestion: 'effect $1', type: 'usage' },
                { pattern: /\beffect\s+(the\s+change)\b/gi, suggestion: 'affect $1', type: 'usage' },
                { pattern: /\bthen\s+I\s+(am|was|will)\b/gi, suggestion: 'than I $1', type: 'usage' },
                { pattern: /\bless\s+people\b/gi, suggestion: 'fewer people', type: 'usage' },
                { pattern: /\bless\s+items\b/gi, suggestion: 'fewer items', type: 'usage' },
                { pattern: /\balot\b/gi, suggestion: 'a lot', type: 'usage' },
                { pattern: /\bnoone\b/gi, suggestion: 'no one', type: 'usage' },
                { pattern: /\bcan\s+not\b/gi, suggestion: 'cannot', type: 'usage' },
                { pattern: /\bwalk\s+by\s+foot\b/gi, suggestion: 'walk on foot', type: 'usage' },
                { pattern: /\bbark\s+loud\b/gi, suggestion: 'bark loudly', type: 'usage' }
            ];

            // Check all error patterns
            const allPatterns = [...spellingErrors, ...grammarErrors, ...usageErrors];
            
            allPatterns.forEach((error) => {
                let match;
                const regex = new RegExp(error.pattern.source, error.pattern.flags);
                while ((match = regex.exec(text)) !== null) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: error.suggestion.replace(/\$(\d+)/g, (_, n) => match[n]),
                        type: error.type,
                        message: `${error.type.charAt(0).toUpperCase() + error.type.slice(1)} error: "${match[0]}" should be "${error.suggestion.replace(/\$(\d+)/g, (_, n) => match[n])}"`
                    });
                }
            });

            return errors;
        },

        // Show notification
        showNotification: function(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;
            
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
                color: white;
                border-radius: 8px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                z-index: 1000;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            `;
            
            document.body.appendChild(notification);
            
            // Animate in
            setTimeout(() => {
                notification.style.transform = 'translateX(0)';
            }, 100);
            
            // Remove after 3 seconds
            setTimeout(() => {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
    };

    // Initialize tooltips
    const initTooltips = () => {
        const tooltipElements = document.querySelectorAll('[title]');
        tooltipElements.forEach(element => {
            element.addEventListener('mouseenter', function(e) {
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = this.getAttribute('title');
                tooltip.style.cssText = `
                    position: absolute;
                    background: #1f2937;
                    color: white;
                    padding: 0.5rem;
                    border-radius: 4px;
                    font-size: 0.8rem;
                    z-index: 1000;
                    pointer-events: none;
                    white-space: nowrap;
                `;
                
                document.body.appendChild(tooltip);
                
                const rect = this.getBoundingClientRect();
                tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
                tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
                
                this.setAttribute('data-original-title', this.getAttribute('title'));
                this.removeAttribute('title');
            });
            
            element.addEventListener('mouseleave', function() {
                const tooltip = document.querySelector('.tooltip');
                if (tooltip) {
                    tooltip.remove();
                }
                if (this.getAttribute('data-original-title')) {
                    this.setAttribute('title', this.getAttribute('data-original-title'));
                    this.removeAttribute('data-original-title');
                }
            });
        });
    };

    // Initialize tooltips
    initTooltips();

    // Add loading states to buttons
    const addLoadingState = (button, text = 'Loading...') => {
        const originalText = button.textContent;
        button.textContent = text;
        button.disabled = true;
        button.classList.add('loading');
        
        return () => {
            button.textContent = originalText;
            button.disabled = false;
            button.classList.remove('loading');
        };
    };

    // Make addLoadingState available globally
    window.WriteAssist.addLoadingState = addLoadingState;

    // Auto-save functionality
    window.WriteAssist.autoSave = {
        interval: null,
        delay: 30000, // 30 seconds
        
        start: function(callback) {
            this.stop(); // Clear any existing interval
            this.interval = setInterval(callback, this.delay);
        },
        
        stop: function() {
            if (this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
        }
    };

    console.log('WriteAssist main.js loaded successfully');
});
