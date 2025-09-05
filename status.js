// Status check page functionality
let applicationData = null;

// Initialize status page
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('search-form')) {
        setupStatusEventListeners();
    }
});

// Setup event listeners for status page
function setupStatusEventListeners() {
    const ticketInput = document.getElementById('ticket-number');
    
    // Enter key to search
    ticketInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchTicket();
        }
    });
    
    // Auto-format ticket number input
    ticketInput.addEventListener('input', function(e) {
        this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });
}

// Search for ticket in both Google Sheets
async function searchTicket() {
    // Check if status check feature is in maintenance
    if (checkFeatureMaintenance('Status Check Service')) {
        return;
    }
    
    const ticketNumber = document.getElementById('ticket-number').value.trim();
    
    if (!ticketNumber) {
        showNotification('Please enter a ticket number', 'error');
        return;
    }
    
    if (ticketNumber.length !== 10) {
        showNotification('Ticket number must be 10 characters', 'error');
        return;
    }
    
    // Show loading state
    showSearchLoading();
    
    try {
        // First check the priority sheet (14hB8W05jLPFvHlJVIOYASAKsHThqf8GUvUUMFbtVPPs)
        let result = await searchInPrioritySheet(ticketNumber);
        
        if (!result) {
            // If not found in priority sheet, check SheetDB
            result = await searchInSheetDB(ticketNumber);
        }
        
        if (result) {
            displayResults(result);
        } else {
            showNoResults();
        }
        
    } catch (error) {
        console.error('Error searching ticket:', error);
        showNotification('Error searching for ticket. Please try again.', 'error');
        hideSearchLoading();
    }
}

// Search in priority Google Sheet
async function searchInPrioritySheet(ticketNumber) {
    try {
        const response = await fetch('https://docs.google.com/spreadsheets/d/14hB8W05jLPFvHlJVIOYASAKsHThqf8GUvUUMFbtVPPs/export?format=csv');
        const csvText = await response.text();
        
        // Parse CSV data
        const lines = csvText.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
                const values = lines[i].split(',');
                const rowData = {};
                
                headers.forEach((header, index) => {
                    rowData[header] = values[index]?.trim() || '';
                });
                
                // Check if ticket number matches
                if (rowData['Ticket Number'] === ticketNumber) {
                    return {
                        ...rowData,
                        source: 'priority'
                    };
                }
            }
        }
        
        return null;
        
    } catch (error) {
        console.error('Error searching priority sheet:', error);
        return null;
    }
}

// Search in SheetDB
async function searchInSheetDB(ticketNumber) {
    try {
        const response = await fetch('https://sheetdb.io/api/v1/tonnrlz934cmf');
        const data = await response.json();
        
        const result = data.find(row => 
            row['Ticket Number'] === ticketNumber
        );
        
        if (result) {
            return {
                ...result,
                source: 'sheetdb'
            };
        }
        
        return null;
        
    } catch (error) {
        console.error('Error searching SheetDB:', error);
        return null;
    }
}

// Display search results
function displayResults(data) {
    hideSearchLoading();
    
    const resultsDiv = document.getElementById('status-results');
    const statusClass = getStatusClass(data.Status);
    const statusIcon = getStatusIcon(data.Status);
    
    resultsDiv.innerHTML = `
        <div class="application-card">
            <div class="application-header">
                <div class="status-badge ${statusClass}">
                    <i class="${statusIcon}"></i>
                    <span>${data.Status || 'Unknown'}</span>
                </div>
                <div class="ticket-info">
                    <span class="ticket-label">Ticket #</span>
                    <span class="ticket-value">${data['Ticket Number']}</span>
                    <button class="copy-btn" onclick="copyToClipboard('ticket-display')">
                        <i class="fas fa-copy"></i>
                    </button>
                    <input type="hidden" id="ticket-display" value="${data['Ticket Number']}">
                </div>
            </div>
            
            <div class="application-details">
                <div class="detail-section">
                    <h3><i class="fas fa-user"></i> Personal Information</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Name:</label>
                            <span>${data.Name || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Username:</label>
                            <span>${data.Username || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Email:</label>
                            <span>${data.Email || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Receiving Email:</label>
                            <span>${data['Email Recieving'] || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-credit-card"></i> Payment Information</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Payment Method:</label>
                            <span>${data['Payment Method'] || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Amount:</label>
                            <span>${data['Amount Charge'] || 'N/A'} ${data.Currency || ''}</span>
                        </div>
                        <div class="detail-item">
                            <label>Transaction ID:</label>
                            <span class="transaction-id">${data['Transaction ID'] || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Reference:</label>
                            <span>${data.Reference || 'None'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> Application Status</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Submission Date:</label>
                            <span>${data.Date || 'N/A'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Current Status:</label>
                            <span class="status-text ${statusClass}">${data.Status || 'Unknown'}</span>
                        </div>
                        <div class="detail-item full-width">
                            <label>Notes:</label>
                            <span class="note-text">${data.Note || 'No additional notes'}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="application-actions">
                <button class="btn-primary" onclick="copyAllDetails()">
                    <i class="fas fa-copy"></i>
                    Copy All Details
                </button>
                <button class="btn-secondary" onclick="resetSearch()">
                    <i class="fas fa-search"></i>
                    Search Another
                </button>
                ${data.Status === 'Pending' ? `
                <button class="btn-info" onclick="showStatusInfo()">
                    <i class="fas fa-question-circle"></i>
                    What's Next?
                </button>
                ` : ''}
            </div>
        </div>
    `;
    
    // Store data for copying
    applicationData = data;
    
    // Show results with animation
    resultsDiv.style.display = 'block';
    resultsDiv.style.animation = 'fadeInUp 0.5s ease';
    
    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Get status class for styling
function getStatusClass(status) {
    switch (status?.toLowerCase()) {
        case 'confirmed':
        case 'completed':
            return 'status-success';
        case 'processing':
            return 'status-processing';
        case 'pending':
            return 'status-pending';
        case 'rejected':
        case 'cancelled':
            return 'status-error';
        default:
            return 'status-unknown';
    }
}

// Get status icon
function getStatusIcon(status) {
    switch (status?.toLowerCase()) {
        case 'confirmed':
        case 'completed':
            return 'fas fa-check-circle';
        case 'processing':
            return 'fas fa-cog fa-spin';
        case 'pending':
            return 'fas fa-clock';
        case 'rejected':
        case 'cancelled':
            return 'fas fa-times-circle';
        default:
            return 'fas fa-question-circle';
    }
}

// Copy all application details
function copyAllDetails() {
    if (!applicationData) return;
    
    const details = `
Application Details:
==================
Ticket Number: ${applicationData['Ticket Number']}
Name: ${applicationData.Name}
Username: ${applicationData.Username}
Email: ${applicationData.Email}
Receiving Email: ${applicationData['Email Recieving']}
Payment Method: ${applicationData['Payment Method']}
Amount: ${applicationData['Amount Charge']} ${applicationData.Currency}
Transaction ID: ${applicationData['Transaction ID']}
Reference: ${applicationData.Reference || 'None'}
Date: ${applicationData.Date}
Status: ${applicationData.Status}
Notes: ${applicationData.Note}
    `.trim();
    
    try {
        navigator.clipboard.writeText(details).then(() => {
            showNotification('All details copied to clipboard!', 'success');
        });
    } catch (err) {
        // Fallback
        const textArea = document.createElement('textarea');
        textArea.value = details;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('All details copied to clipboard!', 'success');
    }
}

// Show status information
function showStatusInfo() {
    const modal = document.createElement('div');
    modal.className = 'status-info-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-info-circle"></i> What Happens Next?</h3>
                <button class="modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="status-timeline">
                    <div class="timeline-item completed">
                        <div class="timeline-icon"><i class="fas fa-check"></i></div>
                        <div class="timeline-content">
                            <h4>Application Submitted</h4>
                            <p>Your application has been successfully submitted and is in our system.</p>
                        </div>
                    </div>
                    <div class="timeline-item current">
                        <div class="timeline-icon"><i class="fas fa-clock"></i></div>
                        <div class="timeline-content">
                            <h4>Under Review</h4>
                            <p>Our team is currently reviewing your application and payment details.</p>
                        </div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-icon"><i class="fas fa-cog"></i></div>
                        <div class="timeline-content">
                            <h4>Processing</h4>
                            <p>Once approved, we'll begin processing your Hive account creation.</p>
                        </div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-icon"><i class="fas fa-check-circle"></i></div>
                        <div class="timeline-content">
                            <h4>Account Ready</h4>
                            <p>Your Hive account will be created and credentials sent to your receiving email.</p>
                        </div>
                    </div>
                </div>
                <div class="info-note">
                    <i class="fas fa-lightbulb"></i>
                    <p><strong>Estimated Processing Time:</strong> 1-3 business days</p>
                    <p><strong>Need Help?</strong> Contact us with your ticket number for assistance.</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.animation = 'fadeIn 0.3s ease';
}

// Show/hide loading states
function showSearchLoading() {
    document.getElementById('search-form').style.display = 'none';
    document.getElementById('search-loading').style.display = 'block';
    document.getElementById('status-results').style.display = 'none';
    document.getElementById('no-results').style.display = 'none';
}

function hideSearchLoading() {
    document.getElementById('search-loading').style.display = 'none';
    document.getElementById('search-form').style.display = 'block';
}

function showNoResults() {
    hideSearchLoading();
    document.getElementById('no-results').style.display = 'block';
    document.getElementById('no-results').style.animation = 'fadeInUp 0.5s ease';
}

function resetSearch() {
    document.getElementById('ticket-number').value = '';
    document.getElementById('search-form').style.display = 'block';
    document.getElementById('status-results').style.display = 'none';
    document.getElementById('no-results').style.display = 'none';
    document.getElementById('search-loading').style.display = 'none';
    applicationData = null;
}

// Copy to clipboard with element ID
function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    const value = element.value || element.textContent;
    
    try {
        navigator.clipboard.writeText(value).then(() => {
            showNotification('Copied to clipboard!', 'success');
        });
    } catch (err) {
        // Fallback
        const textArea = document.createElement('textarea');
        textArea.value = value;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('Copied to clipboard!', 'success');
    }
}

// Add styles for status page
if (!document.querySelector('#status-styles')) {
    const style = document.createElement('style');
    style.id = 'status-styles';
    style.textContent = `
        .status-section {
            padding: 40px 0;
        }
        
        .status-container {
            max-width: 900px;
            margin: 0 auto;
        }
        
        .search-form {
            background-color: var(--bg-secondary);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px var(--shadow-color);
            border: 2px solid var(--border-color);
            margin-bottom: 40px;
        }
        
        .search-input-group {
            display: flex;
            gap: 15px;
            margin-top: 10px;
        }
        
        .search-input-group input {
            flex: 1;
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 10px;
            background-color: var(--bg-tertiary);
            color: var(--text-primary);
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 2px;
            font-family: monospace;
        }
        
        .search-btn {
            background: linear-gradient(135deg, var(--accent-color), #ff8c42);
            color: white;
            border: none;
            padding: 15px 25px;
            border-radius: 10px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .search-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(255, 107, 53, 0.3);
        }
        
        .search-loading {
            text-align: center;
            padding: 60px;
            color: var(--text-secondary);
        }
        
        .search-loading i {
            font-size: 3rem;
            color: var(--accent-color);
            margin-bottom: 20px;
        }
        
        .application-card {
            background-color: var(--bg-secondary);
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 20px 60px var(--shadow-color);
            border: 2px solid var(--border-color);
        }
        
        .application-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            flex-wrap: wrap;
            gap: 20px;
        }
        
        .status-badge {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 20px;
            border-radius: 25px;
            font-weight: 600;
            font-size: 16px;
        }
        
        .status-success {
            background-color: #28a745;
            color: white;
        }
        
        .status-processing {
            background-color: #007bff;
            color: white;
        }
        
        .status-pending {
            background-color: #ffc107;
            color: #000;
        }
        
        .status-error {
            background-color: #dc3545;
            color: white;
        }
        
        .status-unknown {
            background-color: var(--bg-tertiary);
            color: var(--text-primary);
        }
        
        .ticket-info {
            display: flex;
            align-items: center;
            gap: 10px;
            background-color: var(--bg-tertiary);
            padding: 12px 20px;
            border-radius: 10px;
        }
        
        .ticket-label {
            color: var(--text-secondary);
            font-size: 14px;
        }
        
        .ticket-value {
            font-family: monospace;
            font-size: 18px;
            font-weight: bold;
            color: var(--accent-color);
        }
        
        .application-details {
            display: flex;
            flex-direction: column;
            gap: 30px;
            margin-bottom: 30px;
        }
        
        .detail-section h3 {
            color: var(--accent-color);
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--border-color);
        }
        
        .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .detail-item {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        
        .detail-item.full-width {
            grid-column: 1 / -1;
        }
        
        .detail-item label {
            font-weight: 600;
            color: var(--text-secondary);
            font-size: 14px;
        }
        
        .detail-item span {
            color: var(--text-primary);
            padding: 8px 12px;
            background-color: var(--bg-tertiary);
            border-radius: 6px;
            word-break: break-all;
        }
        
        .transaction-id {
            font-family: monospace !important;
            font-size: 14px !important;
        }
        
        .note-text {
            font-style: italic;
        }
        
        .status-text {
            font-weight: bold !important;
        }
        
        .application-actions {
            display: flex;
            gap: 15px;
            justify-content: center;
            flex-wrap: wrap;
        }
        
        .btn-info {
            background-color: #17a2b8;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .btn-info:hover {
            background-color: #138496;
            transform: translateY(-2px);
        }
        
        .no-results {
            text-align: center;
            padding: 60px;
            background-color: var(--bg-secondary);
            border-radius: 20px;
            border: 2px solid var(--border-color);
        }
        
        .no-results i {
            font-size: 4rem;
            color: var(--text-secondary);
            margin-bottom: 20px;
        }
        
        .no-results h3 {
            color: var(--text-primary);
            margin-bottom: 15px;
        }
        
        .no-results-actions {
            display: flex;
            gap: 15px;
            justify-content: center;
            margin-top: 30px;
            flex-wrap: wrap;
        }
        
        .btn-secondary.active {
            background-color: var(--accent-color);
            color: white;
            border-color: var(--accent-color);
        }
        
        /* Modal Styles */
        .status-info-modal {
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
        
        .modal-content {
            background-color: var(--bg-secondary);
            border-radius: 20px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow-y: auto;
            border: 2px solid var(--border-color);
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 25px;
            border-bottom: 2px solid var(--border-color);
        }
        
        .modal-header h3 {
            color: var(--accent-color);
            margin: 0;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .modal-close {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 20px;
            cursor: pointer;
            padding: 5px;
            border-radius: 5px;
            transition: all 0.3s ease;
        }
        
        .modal-close:hover {
            background-color: var(--bg-tertiary);
            color: var(--text-primary);
        }
        
        .modal-body {
            padding: 25px;
        }
        
        .status-timeline {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }
        
        .timeline-item {
            display: flex;
            gap: 15px;
            opacity: 0.5;
            transition: all 0.3s ease;
        }
        
        .timeline-item.completed,
        .timeline-item.current {
            opacity: 1;
        }
        
        .timeline-icon {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: var(--bg-tertiary);
            color: var(--text-secondary);
            flex-shrink: 0;
        }
        
        .timeline-item.completed .timeline-icon {
            background-color: #28a745;
            color: white;
        }
        
        .timeline-item.current .timeline-icon {
            background-color: var(--accent-color);
            color: white;
        }
        
        .timeline-content h4 {
            margin: 0 0 5px 0;
            color: var(--text-primary);
        }
        
        .timeline-content p {
            margin: 0;
            color: var(--text-secondary);
            font-size: 14px;
        }
        
        .info-note {
            background-color: var(--bg-tertiary);
            padding: 20px;
            border-radius: 10px;
            margin-top: 25px;
            border-left: 4px solid var(--accent-color);
        }
        
        .info-note i {
            color: var(--accent-color);
            margin-right: 10px;
        }
        
        .info-note p {
            margin: 5px 0;
            color: var(--text-primary);
        }
        
        @media (max-width: 768px) {
            .search-input-group {
                flex-direction: column;
            }
            
            .application-header {
                flex-direction: column;
                text-align: center;
            }
            
            .detail-grid {
                grid-template-columns: 1fr;
            }
            
            .application-actions {
                flex-direction: column;
                align-items: center;
            }
            
            .application-actions .btn-primary,
            .application-actions .btn-secondary,
            .application-actions .btn-info {
                width: 100%;
                max-width: 250px;
            }
            
            .no-results-actions {
                flex-direction: column;
                align-items: center;
            }
        }
    `;
    document.head.appendChild(style);
}
