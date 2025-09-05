// DOM Elements
const loadingScreen = document.getElementById('loading-screen');
const mainContent = document.getElementById('main-content');
const themeToggle = document.getElementById('theme-toggle');
const mobileMenuToggle = document.getElementById('mobile-menu');
const mobileMenuContent = document.getElementById('mobile-menu-content');
const hiveRulesContainer = document.getElementById('hive-rules');

// Theme Management
let currentTheme = localStorage.getItem('theme') || 'dark';

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    // Set initial theme
    setTheme(currentTheme);
    
    // Simulate loading time
    setTimeout(() => {
        hideLoadingScreen();
    }, 2000);
    
    // Load Hive Pakistan rules
    loadHiveRules();
    
    // Add event listeners
    setupEventListeners();
});

// Theme Functions
function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    // Update theme toggle icon
    const themeIcon = themeToggle.querySelector('i');
    if (theme === 'light') {
        themeIcon.className = 'fas fa-moon';
    } else {
        themeIcon.className = 'fas fa-sun';
    }
}

function toggleTheme() {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    
    // Add a nice transition effect
    document.body.style.transition = 'all 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
}

// Loading Screen
function hideLoadingScreen() {
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        mainContent.style.display = 'block';
        mainContent.style.animation = 'fadeIn 0.5s ease';
    }, 500);
}

// Mobile Menu
function toggleMobileMenu() {
    mobileMenuContent.classList.toggle('active');
    const icon = mobileMenuToggle.querySelector('i');
    
    if (mobileMenuContent.classList.contains('active')) {
        icon.className = 'fas fa-times';
        mobileMenuContent.style.display = 'block';
    } else {
        icon.className = 'fas fa-bars';
        setTimeout(() => {
            mobileMenuContent.style.display = 'none';
        }, 300);
    }
}

// Load Hive Pakistan Rules
async function loadHiveRules() {
    try {
        // Simulate API call to hive.blog
        // In a real implementation, you would fetch from the Hive API
        setTimeout(() => {
            const rules = [
                {
                    title: "Original Content Only",
                    description: "All posts must be original content created by the author. Plagiarism is strictly prohibited."
                },
                {
                    title: "Respectful Communication",
                    description: "Maintain respectful and constructive communication with all community members."
                },
                {
                    title: "Quality Standards",
                    description: "Posts should meet minimum quality standards with proper formatting and meaningful content."
                },
                {
                    title: "Community Guidelines",
                    description: "Follow all Hive Pakistan community guidelines and participate actively in discussions."
                },
                {
                    title: "Verification Required",
                    description: "All new members must complete the verification process before full participation."
                },
                {
                    title: "No Spam or Self-Promotion",
                    description: "Avoid excessive self-promotion and spam. Focus on valuable content creation."
                },
                {
                    title: "Language Requirements",
                    description: "Posts can be in English or Urdu. Provide translations when necessary for broader understanding."
                },
                {
                    title: "Image Attribution",
                    description: "Properly attribute all images and media used in posts. Use original or royalty-free content."
                }
            ];
            
            displayRules(rules);
        }, 1500);
        
    } catch (error) {
        console.error('Error loading rules:', error);
        hiveRulesContainer.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Unable to load community rules. Please try again later.</p>
            </div>
        `;
    }
}

function displayRules(rules) {
    const rulesHTML = rules.map((rule, index) => `
        <div class="rule-item" style="animation: fadeInUp 0.5s ease ${index * 0.1}s both;">
            <div class="rule-number">${index + 1}</div>
            <div class="rule-content">
                <h3>${rule.title}</h3>
                <p>${rule.description}</p>
            </div>
        </div>
    `).join('');
    
    hiveRulesContainer.innerHTML = `
        <div class="rules-list">
            ${rulesHTML}
        </div>
    `;
    
    // Add CSS for rule items if not already present
    if (!document.querySelector('#rules-styles')) {
        const style = document.createElement('style');
        style.id = 'rules-styles';
        style.textContent = `
            .rules-list {
                display: grid;
                gap: 20px;
            }
            
            .rule-item {
                display: flex;
                align-items: flex-start;
                gap: 20px;
                padding: 20px;
                background-color: var(--bg-tertiary);
                border-radius: 10px;
                border-left: 4px solid var(--accent-color);
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            
            .rule-item:hover {
                transform: translateX(10px);
                box-shadow: 0 10px 30px var(--shadow-color);
            }
            
            .rule-number {
                background: linear-gradient(135deg, var(--accent-color), #ff8c42);
                color: white;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 1.2rem;
                flex-shrink: 0;
            }
            
            .rule-content h3 {
                color: var(--accent-color);
                margin-bottom: 8px;
                font-size: 1.1rem;
            }
            
            .rule-content p {
                color: var(--text-secondary);
                line-height: 1.6;
            }
            
            .error-message {
                text-align: center;
                color: var(--text-secondary);
                padding: 40px;
            }
            
            .error-message i {
                font-size: 2rem;
                color: #ff6b6b;
                margin-bottom: 15px;
            }
            
            @media (max-width: 768px) {
                .rule-item {
                    flex-direction: column;
                    text-align: center;
                    gap: 15px;
                }
                
                .rule-item:hover {
                    transform: translateY(-5px);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Image Download Function
function downloadImage(imageUrl, filename) {
    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    link.target = '_blank';
    
    // Add some visual feedback
    const button = event.target.closest('.download-btn');
    const originalText = button.innerHTML;
    
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Downloading...';
    button.disabled = true;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Reset button after a short delay
    setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
    }, 2000);
    
    // Show success message
    showNotification('Download started! Check your downloads folder.', 'success');
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add notification styles if not present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: var(--bg-secondary);
                border: 2px solid var(--border-color);
                border-radius: 10px;
                padding: 15px 20px;
                box-shadow: 0 10px 30px var(--shadow-color);
                z-index: 1000;
                animation: slideInRight 0.3s ease;
                max-width: 300px;
            }
            
            .notification-success {
                border-color: #28a745;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
                color: var(--text-primary);
            }
            
            .notification-success .notification-content i {
                color: #28a745;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @media (max-width: 480px) {
                .notification {
                    top: 10px;
                    right: 10px;
                    left: 10px;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

// Event Listeners Setup
function setupEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Mobile menu toggle
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileMenuToggle.contains(e.target) && !mobileMenuContent.contains(e.target)) {
            if (mobileMenuContent.classList.contains('active')) {
                toggleMobileMenu();
            }
        }
    });
    
    // Smooth scrolling for internal links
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
    
    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease both';
            }
        });
    }, observerOptions);
    
    // Observe elements for scroll animations
    document.querySelectorAll('.step, .notice-box').forEach(el => {
        observer.observe(el);
    });
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Toggle theme with Ctrl/Cmd + Shift + T
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        toggleTheme();
    }
    
    // Toggle mobile menu with Escape
    if (e.key === 'Escape' && mobileMenuContent.classList.contains('active')) {
        toggleMobileMenu();
    }
});

// Add loading states for buttons
document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-primary, .btn-secondary')) {
        const button = e.target;
        const originalText = button.textContent;
        
        // Add loading state
        button.style.opacity = '0.7';
        button.style.transform = 'scale(0.95)';
        
        // Reset after animation
        setTimeout(() => {
            button.style.opacity = '';
            button.style.transform = '';
        }, 200);
    }
});

// Performance optimization: Debounce resize events
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Handle any resize-specific logic here
        if (window.innerWidth > 768 && mobileMenuContent.classList.contains('active')) {
            toggleMobileMenu();
        }
    }, 250);
});

// Add some easter eggs
let clickCount = 0;
document.querySelector('.logo').addEventListener('click', () => {
    clickCount++;
    if (clickCount === 5) {
        showNotification('🎉 You found the easter egg! Welcome to Hive Pakistan!', 'success');
        clickCount = 0;
    }
});

console.log('🚀 Start With Hive website loaded successfully!');
console.log('💡 Press Ctrl+Shift+T to toggle theme');
console.log('🎯 Click the logo 5 times for a surprise!');
