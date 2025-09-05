// Signup page functionality
let paymentMethods = [];
let isUsernameValid = false;

// Initialize signup page
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('signup-form')) {
        loadPaymentMethods();
        setupSignupEventListeners();
    }
});

// Load payment methods from Google Sheets
async function loadPaymentMethods() {
    try {
        const response = await fetch('https://docs.google.com/spreadsheets/d/1RTyStoCTxUeyxmnVYHKXykkSM651B-HADKLFi7maelI/export?format=csv');
        const csvText = await response.text();
        
        // Parse CSV data
        const lines = csvText.split('\n');
        const headers = lines[0].split(',');
        
        paymentMethods = [];
        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
                const values = lines[i].split(',');
                if (values.length >= 4) {
                    paymentMethods.push({
                        method: values[0]?.trim(),
                        address: values[1]?.trim(),
                        amount: values[2]?.trim(),
                        currency: values[3]?.trim()
                    });
                }
            }
        }
        
        // Populate payment method dropdown
        const select = document.getElementById('payment-method');
        paymentMethods.forEach(method => {
            if (method.method) {
                const option = document.createElement('option');
                option.value = method.method;
                option.textContent = `${method.method} - ${method.amount} ${method.currency}`;
                select.appendChild(option);
            }
        });
        
    } catch (error) {
        console.error('Error loading payment methods:', error);
        // Fallback payment methods
        const select = document.getElementById('payment-method');
        const fallbackMethods = [
            { method: 'Binance', address: '493091367', amount: '2', currency: 'USDT' },
            { method: 'Tron Trc 20', address: 'sguyff6fygyt6', amount: '5', currency: 'USDT' },
            { method: 'Jazzcash', address: '31010101010', amount: '700', currency: 'PKR' }
        ];
        
        paymentMethods = fallbackMethods;
        fallbackMethods.forEach(method => {
            const option = document.createElement('option');
            option.value = method.method;
            option.textContent = `${method.method} - ${method.amount} ${method.currency}`;
            select.appendChild(option);
        });
    }
}

// Setup event listeners for signup form
function setupSignupEventListeners() {
    const usernameInput = document.getElementById('username');
    const paymentMethodSelect = document.getElementById('payment-method');
    const signupForm = document.getElementById('signup-form');
    
    // Username validation
    let usernameTimeout;
    usernameInput.addEventListener('input', function() {
        clearTimeout(usernameTimeout);
        usernameTimeout = setTimeout(() => {
            validateUsername(this.value);
        }, 500);
    });
    
    // Payment method selection
    paymentMethodSelect.addEventListener('change', function() {
        showPaymentDetails(this.value);
    });
    
    // Form submission
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitSignupForm();
    });
}

// Validate username against existing users and Hive.blog
async function validateUsername(username) {
    const statusDiv = document.getElementById('username-status');
    
    if (!username || username.length < 3) {
        statusDiv.innerHTML = '';
        isUsernameValid = false;
        return;
    }
    
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking username...';
    
    try {
        // First check existing users in our database
        const existingUsers = await checkExistingUsers(username);
        if (existingUsers) {
            statusDiv.innerHTML = '<i class="fas fa-times-circle" style="color: #ff6b6b;"></i> Username already taken in our system';
            isUsernameValid = false;
            return;
        }
        
        // Then check Hive.blog
        const hiveExists = await checkHiveUsername(username);
        if (hiveExists) {
            statusDiv.innerHTML = '<i class="fas fa-times-circle" style="color: #ff6b6b;"></i> Username already exists on Hive.blog';
            isUsernameValid = false;
            return;
        }
        
        // Username is available
        statusDiv.innerHTML = '<i class="fas fa-check-circle" style="color: #28a745;"></i> Username available';
        isUsernameValid = true;
        
    } catch (error) {
        console.error('Error validating username:', error);
        statusDiv.innerHTML = '<i class="fas fa-exclamation-triangle" style="color: #ffc107;"></i> Unable to verify username';
        isUsernameValid = false;
    }
}

// Check existing users in our SheetDB
async function checkExistingUsers(username) {
    try {
        const response = await fetch('https://sheetdb.io/api/v1/tonnrlz934cmf');
        const data = await response.json();
        
        return data.some(user => 
            user.Username && user.Username.toLowerCase() === username.toLowerCase()
        );
    } catch (error) {
        console.error('Error checking existing users:', error);
        return false;
    }
}

// Check username on Hive.blog using their API
async function checkHiveUsername(username) {
    try {
        // Use Hive API to check if account exists
        const response = await fetch('https://api.hive.blog', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                jsonrpc: '2.0',
                method: 'condenser_api.get_accounts',
                params: [[username]],
                id: 1
            })
        });
        
        const data = await response.json();
        return data.result && data.result.length > 0;
        
    } catch (error) {
        console.error('Error checking Hive username:', error);
        // If API fails, assume username might exist to be safe
        return false;
    }
}

// Show payment details when method is selected
function showPaymentDetails(selectedMethod) {
    const paymentDetails = document.getElementById('payment-details');
    const transactionGroup = document.getElementById('transaction-group');
    
    if (!selectedMethod) {
        paymentDetails.style.display = 'none';
        transactionGroup.style.display = 'none';
        return;
    }
    
    const method = paymentMethods.find(m => m.method === selectedMethod);
    if (method) {
        document.getElementById('payment-address').value = method.address;
        document.getElementById('payment-amount').textContent = method.amount;
        document.getElementById('payment-currency').textContent = method.currency;
        
        paymentDetails.style.display = 'block';
        transactionGroup.style.display = 'block';
        
        // Add animation
        paymentDetails.style.animation = 'fadeInUp 0.5s ease';
        transactionGroup.style.animation = 'fadeInUp 0.5s ease 0.2s both';
    }
}

// Copy to clipboard functionality
function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    element.select();
    element.setSelectionRange(0, 99999);
    
    try {
        document.execCommand('copy');
        showNotification('Copied to clipboard!', 'success');
    } catch (err) {
        // Fallback for modern browsers
        navigator.clipboard.writeText(element.value).then(() => {
            showNotification('Copied to clipboard!', 'success');
        }).catch(() => {
            showNotification('Failed to copy', 'error');
        });
    }
}

// Generate random ticket number
function generateTicketNumber() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Submit signup form
async function submitSignupForm() {
    // Check if signup feature is in maintenance
    if (checkFeatureMaintenance('Signup Service')) {
        return;
    }
    
    const submitBtn = document.getElementById('submit-btn');
    const originalText = submitBtn.innerHTML;
    
    // Validate form
    if (!isUsernameValid) {
        showNotification('Please choose a valid username', 'error');
        return;
    }
    
    const formData = new FormData(document.getElementById('signup-form'));
    const paymentMethod = formData.get('payment-method');
    const transactionId = formData.get('transaction-id');
    
    if (!paymentMethod) {
        showNotification('Please select a payment method', 'error');
        return;
    }
    
    if (!transactionId) {
        showNotification('Please enter transaction ID', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;
    
    try {
        // Generate ticket number
        const ticketNumber = generateTicketNumber();
        const currentDate = new Date().toISOString().split('T')[0];
        
        // Get selected payment method details
        const selectedPaymentMethod = paymentMethods.find(m => m.method === paymentMethod);
        
        // Prepare data for SheetDB
        const submissionData = {
            Name: formData.get('name'),
            Email: formData.get('email'),
            Password: formData.get('password'),
            Username: formData.get('username'),
            'Ticket Number': ticketNumber,
            Reference: formData.get('referral') || '',
            'Transaction ID': transactionId,
            Date: currentDate,
            Status: 'Pending',
            Note: 'Your Request Pending',
            'Amount Charge': selectedPaymentMethod ? selectedPaymentMethod.amount : '',
            Currency: selectedPaymentMethod ? selectedPaymentMethod.currency : '',
            'Payment Method': paymentMethod,
            'Email Recieving': formData.get('receiving-email')
        };
        
        // Submit to SheetDB
        const response = await fetch('https://sheetdb.io/api/v1/tonnrlz934cmf', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(submissionData)
        });
        
        if (response.ok) {
            // Show success message
            document.getElementById('signup-form').style.display = 'none';
            document.getElementById('generated-ticket').textContent = ticketNumber;
            document.getElementById('success-message').style.display = 'block';
            document.getElementById('success-message').style.animation = 'fadeInUp 0.5s ease';
            
            // Scroll to success message
            document.getElementById('success-message').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            
        } else {
            throw new Error('Failed to submit application');
        }
        
    } catch (error) {
        console.error('Error submitting form:', error);
        showNotification('Failed to submit application. Please try again.', 'error');
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Copy ticket number
function copyTicketNumber() {
    const ticketElement = document.getElementById('generated-ticket');
    const ticketNumber = ticketElement.textContent;
    
    try {
        navigator.clipboard.writeText(ticketNumber).then(() => {
            showNotification('Ticket number copied!', 'success');
        });
    } catch (err) {
        // Fallback
        const textArea = document.createElement('textarea');
        textArea.value = ticketNumber;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('Ticket number copied!', 'success');
    }
}

// Add styles for signup form
if (!document.querySelector('#signup-styles')) {
    const style = document.createElement('style');
    style.id = 'signup-styles';
    style.textContent = `
        .signup-section {
            padding: 40px 0;
        }
        
        .signup-container {
            max-width: 800px;
            margin: 0 auto;
            background-color: var(--bg-secondary);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px var(--shadow-color);
            border: 2px solid var(--border-color);
        }
        
        .signup-form {
            display: flex;
            flex-direction: column;
            gap: 25px;
        }
        
        .form-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        
        .form-group label {
            font-weight: 600;
            color: var(--text-primary);
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .form-group input,
        .form-group select {
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 10px;
            background-color: var(--bg-tertiary);
            color: var(--text-primary);
            font-size: 16px;
            transition: all 0.3s ease;
        }
        
        .form-group input:focus,
        .form-group select:focus {
            outline: none;
            border-color: var(--accent-color);
            box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }
        
        .form-note {
            color: var(--text-secondary);
            font-size: 14px;
            font-style: italic;
        }
        
        .username-status {
            font-size: 14px;
            margin-top: 5px;
        }
        
        .payment-section {
            background-color: var(--bg-tertiary);
            padding: 25px;
            border-radius: 15px;
            border: 2px solid var(--border-color);
        }
        
        .payment-section h3 {
            color: var(--accent-color);
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .payment-details {
            background-color: var(--bg-secondary);
            padding: 20px;
            border-radius: 10px;
            margin: 15px 0;
        }
        
        .payment-info {
            display: grid;
            gap: 15px;
        }
        
        .copy-field {
            display: flex;
            gap: 10px;
        }
        
        .copy-field input {
            flex: 1;
        }
        
        .copy-btn {
            background-color: var(--accent-color);
            color: white;
            border: none;
            padding: 15px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            min-width: 50px;
        }
        
        .copy-btn:hover {
            background-color: #ff8c42;
            transform: translateY(-2px);
        }
        
        .amount-display {
            font-size: 18px;
            font-weight: bold;
            color: var(--accent-color);
            background-color: var(--bg-primary);
            padding: 10px 15px;
            border-radius: 8px;
            display: inline-block;
        }
        
        .submit-btn {
            background: linear-gradient(135deg, var(--accent-color), #ff8c42);
            color: white;
            border: none;
            padding: 18px 30px;
            border-radius: 25px;
            font-size: 18px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 20px;
        }
        
        .submit-btn:hover:not(:disabled) {
            transform: translateY(-3px);
            box-shadow: 0 15px 30px rgba(255, 107, 53, 0.4);
        }
        
        .submit-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
        }
        
        .success-message {
            text-align: center;
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
            padding: 40px;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(40, 167, 69, 0.3);
        }
        
        .success-content h3 {
            margin: 20px 0;
            font-size: 24px;
        }
        
        .success-content i {
            font-size: 60px;
            margin-bottom: 20px;
        }
        
        .ticket-number {
            background-color: rgba(255, 255, 255, 0.2);
            padding: 15px;
            border-radius: 10px;
            margin: 20px 0;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            font-size: 20px;
            font-weight: bold;
            font-family: monospace;
        }
        
        .success-note {
            margin: 20px 0;
            font-size: 16px;
            line-height: 1.6;
        }
        
        .success-actions {
            display: flex;
            gap: 15px;
            justify-content: center;
            margin-top: 30px;
            flex-wrap: wrap;
        }
        
        .btn-primary.active {
            background-color: var(--accent-color);
            color: white;
        }
        
        .nav-item {
            cursor: pointer;
            transition: color 0.3s ease;
        }
        
        .nav-item:hover {
            color: var(--accent-color);
        }
        
        @media (max-width: 768px) {
            .signup-container {
                padding: 25px;
                margin: 0 15px;
            }
            
            .copy-field {
                flex-direction: column;
            }
            
            .success-actions {
                flex-direction: column;
                align-items: center;
            }
            
            .success-actions .btn-primary,
            .success-actions .btn-secondary {
                width: 100%;
                max-width: 250px;
            }
        }
    `;
    document.head.appendChild(style);
}
