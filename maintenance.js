// Maintenance mode functionality
const MAINTENANCE_SHEETS = {
    website: 'https://docs.google.com/spreadsheets/d/14w_P4XD4ltpJmGcdAyIqDKSl1hZAw8HsjSjDLel56x4/export?format=csv',
    features: 'https://docs.google.com/spreadsheets/d/19WW7QGH4GYLfjKKC5_RdZ4haaIHDjKvFxJNrBeBdhVY/export?format=csv'
};

let maintenanceStatus = {
    website: { status: 'off', reason: '' },
    features: { status: 'off', reason: '' }
};

// Check maintenance status on page load
document.addEventListener('DOMContentLoaded', function() {
    checkMaintenanceStatus();
});

// Check both maintenance sheets
async function checkMaintenanceStatus() {
    try {
        // Check website maintenance
        const websiteStatus = await checkMaintenanceSheet(MAINTENANCE_SHEETS.website);
        maintenanceStatus.website = websiteStatus;
        
        // Check features maintenance
        const featuresStatus = await checkMaintenanceSheet(MAINTENANCE_SHEETS.features);
        maintenanceStatus.features = featuresStatus;
        
        // Handle maintenance modes
        if (maintenanceStatus.website.status === 'on') {
            showWebsiteMaintenanceError(maintenanceStatus.website.reason);
            return;
        }
        
        // If website is not in maintenance, continue normal loading
        if (typeof hideLoadingScreen === 'function') {
            setTimeout(hideLoadingScreen, 2000);
        }
        
    } catch (error) {
        console.error('Error checking maintenance status:', error);
        // If maintenance check fails, allow website to load normally
        if (typeof hideLoadingScreen === 'function') {
            setTimeout(hideLoadingScreen, 2000);
        }
    }
}

// Check individual maintenance sheet
async function checkMaintenanceSheet(sheetUrl) {
    try {
        const response = await fetch(sheetUrl);
        const csvText = await response.text();
        
        const lines = csvText.split('\n');
        if (lines.length >= 2) {
            const values = lines[1].split(',');
            return {
                status: values[0]?.trim().toLowerCase() || 'off',
                reason: values[1]?.trim() || 'Maintenance in progress'
            };
        }
        
        return { status: 'off', reason: '' };
        
    } catch (error) {
        console.error('Error fetching maintenance sheet:', error);
        return { status: 'off', reason: '' };
    }
}

// Show website maintenance error (blocks entire website)
function showWebsiteMaintenanceError(reason) {
    const mainContent = document.getElementById('main-content');
    const loadingScreen = document.getElementById('loading-screen');
    
    // Hide loading screen and main content
    if (loadingScreen) loadingScreen.style.display = 'none';
    if (mainContent) mainContent.style.display = 'none';
    
    // Create maintenance screen
    const maintenanceScreen = document.createElement('div');
    maintenanceScreen.id = 'maintenance-screen';
    maintenanceScreen.innerHTML = `
        <div class="maintenance-container">
            <div class="maintenance-content">
                <div class="maintenance-icon">
                    <i class="fas fa-tools"></i>
                </div>
                <h1>Website Under Maintenance</h1>
                <p class="maintenance-reason">${reason || 'We are currently performing scheduled maintenance on our website.'}</p>
                <div class="maintenance-details">
                    <p>We apologize for any inconvenience. Our team is working to restore full functionality as soon as possible.</p>
                    <p>Please check back later.</p>
                </div>
                <div class="maintenance-actions">
                    <button class="refresh-btn" onclick="window.location.reload()">
                        <i class="fas fa-sync-alt"></i>
                        Refresh Page
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(maintenanceScreen);
    
    // Add maintenance styles
    addMaintenanceStyles();
}

// Show feature maintenance error (for signup/status features)
function showFeatureMaintenanceError(featureName, reason) {
    const modal = document.createElement('div');
    modal.className = 'maintenance-modal';
    modal.innerHTML = `
        <div class="maintenance-modal-content">
            <div class="maintenance-modal-header">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Service Temporarily Unavailable</h3>
            </div>
            <div class="maintenance-modal-body">
                <p><strong>${featureName}</strong> is currently under maintenance.</p>
                <div class="maintenance-reason-box">
                    <i class="fas fa-info-circle"></i>
                    <span>${reason || 'This feature is temporarily unavailable due to scheduled maintenance.'}</span>
                </div>
                <p>We apologize for the inconvenience. Please try again later.</p>
            </div>
            <div class="maintenance-modal-actions">
                <button class="btn-primary" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-check"></i>
                    Understood
                </button>
                <button class="btn-secondary" onclick="window.location.href='index.html'">
                    <i class="fas fa-home"></i>
                    Go Home
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.animation = 'fadeIn 0.3s ease';
    
    // Add maintenance styles if not already present
    addMaintenanceStyles();
}

// Check if features are in maintenance before allowing actions
function checkFeatureMaintenance(featureName) {
    if (maintenanceStatus.features.status === 'on') {
        showFeatureMaintenanceError(featureName, maintenanceStatus.features.reason);
        return true; // Feature is in maintenance
    }
    return false; // Feature is available
}

// Add maintenance styles
function addMaintenanceStyles() {
    if (document.querySelector('#maintenance-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'maintenance-styles';
    style.textContent = `
        #maintenance-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #1a1a1a, #2d2d2d);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .maintenance-container {
            text-align: center;
            max-width: 600px;
            padding: 40px;
            background-color: rgba(255, 255, 255, 0.05);
            border-radius: 20px;
            border: 2px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        .maintenance-content {
            color: white;
        }
        
        .maintenance-icon {
            font-size: 80px;
            color: #ff6b35;
            margin-bottom: 30px;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
        
        .maintenance-content h1 {
            font-size: 2.5rem;
            margin-bottom: 20px;
            color: #ff6b35;
        }
        
        .maintenance-reason {
            font-size: 1.2rem;
            margin-bottom: 30px;
            color: #cccccc;
            font-weight: 600;
            background-color: rgba(255, 107, 53, 0.1);
            padding: 15px;
            border-radius: 10px;
            border-left: 4px solid #ff6b35;
        }
        
        .maintenance-details {
            margin-bottom: 40px;
            line-height: 1.6;
        }
        
        .maintenance-details p {
            margin-bottom: 10px;
            color: #aaaaaa;
        }
        
        .refresh-btn {
            background: linear-gradient(135deg, #ff6b35, #ff8c42);
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 25px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        
        .refresh-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 15px 30px rgba(255, 107, 53, 0.4);
        }
        
        .maintenance-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            padding: 20px;
        }
        
        .maintenance-modal-content {
            background-color: var(--bg-secondary, #1a1a1a);
            border-radius: 20px;
            max-width: 500px;
            width: 100%;
            border: 2px solid var(--border-color, #333);
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }
        
        .maintenance-modal-header {
            padding: 25px;
            text-align: center;
            border-bottom: 2px solid var(--border-color, #333);
            color: #ff6b35;
        }
        
        .maintenance-modal-header i {
            font-size: 3rem;
            margin-bottom: 15px;
            display: block;
        }
        
        .maintenance-modal-header h3 {
            margin: 0;
            font-size: 1.5rem;
        }
        
        .maintenance-modal-body {
            padding: 25px;
            color: var(--text-primary, white);
            text-align: center;
        }
        
        .maintenance-reason-box {
            background-color: var(--bg-tertiary, #2d2d2d);
            padding: 15px;
            border-radius: 10px;
            margin: 20px 0;
            border-left: 4px solid #ff6b35;
            display: flex;
            align-items: flex-start;
            gap: 10px;
            text-align: left;
        }
        
        .maintenance-reason-box i {
            color: #ff6b35;
            margin-top: 2px;
            flex-shrink: 0;
        }
        
        .maintenance-modal-actions {
            padding: 25px;
            display: flex;
            gap: 15px;
            justify-content: center;
            border-top: 2px solid var(--border-color, #333);
        }
        
        .maintenance-modal-actions .btn-primary,
        .maintenance-modal-actions .btn-secondary {
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            border: none;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .maintenance-modal-actions .btn-primary {
            background: linear-gradient(135deg, #ff6b35, #ff8c42);
            color: white;
        }
        
        .maintenance-modal-actions .btn-secondary {
            background-color: transparent;
            color: var(--text-primary, white);
            border: 2px solid var(--border-color, #333);
        }
        
        .maintenance-modal-actions .btn-primary:hover,
        .maintenance-modal-actions .btn-secondary:hover {
            transform: translateY(-2px);
        }
        
        @media (max-width: 768px) {
            .maintenance-container {
                padding: 30px 20px;
                margin: 20px;
            }
            
            .maintenance-content h1 {
                font-size: 2rem;
            }
            
            .maintenance-reason {
                font-size: 1rem;
            }
            
            .maintenance-modal-actions {
                flex-direction: column;
            }
            
            .maintenance-modal-actions .btn-primary,
            .maintenance-modal-actions .btn-secondary {
                width: 100%;
                justify-content: center;
            }
        }
    `;
    
    document.head.appendChild(style);
}

// Override the original hideLoadingScreen function to check maintenance first
const originalHideLoadingScreen = window.hideLoadingScreen;
window.hideLoadingScreen = function() {
    // Only hide loading screen if website is not in maintenance
    if (maintenanceStatus.website.status !== 'on') {
        if (originalHideLoadingScreen) {
            originalHideLoadingScreen();
        } else {
            const loadingScreen = document.getElementById('loading-screen');
            const mainContent = document.getElementById('main-content');
            if (loadingScreen) {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    if (mainContent) {
                        mainContent.style.display = 'block';
                        mainContent.style.animation = 'fadeIn 0.5s ease';
                    }
                }, 500);
            }
        }
    }
};

// Export functions for use in other scripts
window.checkFeatureMaintenance = checkFeatureMaintenance;
window.maintenanceStatus = maintenanceStatus;
