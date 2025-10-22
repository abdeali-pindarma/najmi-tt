// Application Data - Clean Version with Correct Owner Information
const appData = {
    owners: [{
            name: "Mohammed Sakhi",
            phone: "8905452053",
            role: "Owner & Manager"
        },
        {
            name: "Muffadal Borigamwala",
            phone: "9660425753",
            role: "Owner & Manager"
        }
    ],
    businessName: "Saify TT House",
    upiId: "saify.tt@paytm",
    table: {
        id: 1,
        name: "Table Tennis Table",
        hourlyRate: 100
    },
    timeSlots: [
        "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
        "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
        "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
    ],
    durations: [
        { value: 1, label: "1 Hour", multiplier: 1 },
        { value: 2, label: "2 Hours", multiplier: 2 },
        { value: 3, label: "3 Hours", multiplier: 3 },
        { value: 4, label: "4 Hours", multiplier: 4 }
    ],
    paymentMethods: [
        { value: "cash", label: "Cash Payment", icon: "💵", description: "Pay cash at the facility" },
        { value: "upi", label: "UPI Payment", icon: "📱", description: "Scan QR code to pay instantly" }
    ],
    cancellationPolicy: {
        freeUntil: 2,
        partialRefund: 0.5,
        noRefund: 0
    },
    ownerPassword: "owner123"
};

// Clean state - No dummy bookings
let bookings = [];
let currentBookingId = 1;
let currentBookingData = null;
let isOwnerLoggedIn = false;
let selectedBookingForCancellation = null;

// Screen Navigation Functions
function showWelcomeScreen() {
    hideAllScreens();
    const welcomeScreen = document.getElementById('welcome-screen');
    if (welcomeScreen) {
        welcomeScreen.classList.add('active');
        // Add smooth entrance animation
        welcomeScreen.style.opacity = '0';
        setTimeout(() => {
            welcomeScreen.style.opacity = '1';
        }, 50);
    }
    isOwnerLoggedIn = false;
    clearAllForms();
}

function showBookingScreen() {
    hideAllScreens();
    const bookingScreen = document.getElementById('booking-screen');
    if (bookingScreen) {
        bookingScreen.classList.add('active');
        bookingScreen.style.opacity = '0';
        setTimeout(() => {
            bookingScreen.style.opacity = '1';
        }, 50);
    }
    initializeBookingForm();
}

function showCancellationScreen() {
    hideAllScreens();
    const cancellationScreen = document.getElementById('cancellation-screen');
    if (cancellationScreen) {
        cancellationScreen.classList.add('active');
        cancellationScreen.style.opacity = '0';
        setTimeout(() => {
            cancellationScreen.style.opacity = '1';
        }, 50);
    }
    clearCancellationSearch();
}

function showDashboardLogin() {
    hideAllScreens();
    const dashboardLoginScreen = document.getElementById('dashboard-login-screen');
    if (dashboardLoginScreen) {
        dashboardLoginScreen.classList.add('active');
        dashboardLoginScreen.style.opacity = '0';
        setTimeout(() => {
            dashboardLoginScreen.style.opacity = '1';
        }, 50);
    }
    const passwordField = document.getElementById('owner-password');
    if (passwordField) {
        passwordField.value = '';
    }
}

function showDashboard() {
    if (!isOwnerLoggedIn) {
        showDashboardLogin();
        return;
    }
    hideAllScreens();
    const dashboardScreen = document.getElementById('dashboard-screen');
    if (dashboardScreen) {
        dashboardScreen.classList.add('active');
        dashboardScreen.style.opacity = '0';
        setTimeout(() => {
            dashboardScreen.style.opacity = '1';
        }, 50);
    }
    updateDashboardStats();
    displayDashboardBookings();
}

function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        if (screen) {
            screen.classList.remove('active');
            screen.style.opacity = '0';
        }
    });
}

function clearAllForms() {
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.reset();
    }
    clearCancellationSearch();
    const passwordField = document.getElementById('owner-password');
    if (passwordField) {
        passwordField.value = '';
    }
}

// Initialize Application
function initializeApp() {
    console.log('🚀 Initializing Saify TT House App...');

    // Set minimum date to today
    const bookingDateField = document.getElementById('booking-date');
    if (bookingDateField) {
        const today = new Date().toISOString().split('T')[0];
        bookingDateField.setAttribute('min', today);
        bookingDateField.value = today;
    }

    populateTimeSlots();
    populateDurations();
    setupEventListeners();
    updateBookingSummary();

    // Make functions globally available
    window.showWelcomeScreen = showWelcomeScreen;
    window.showBookingScreen = showBookingScreen;
    window.showCancellationScreen = showCancellationScreen;
    window.showDashboardLogin = showDashboardLogin;
    window.showDashboard = showDashboard;
    window.searchBookingForCancellation = searchBookingForCancellation;
    window.initiateCancellation = initiateCancellation;
    window.confirmCancellation = confirmCancellation;
    window.closeCancellationModal = closeCancellationModal;
    window.closePaymentModal = closePaymentModal;
    window.completeBooking = completeBooking;
    window.closeSuccessModal = closeSuccessModal;
    window.ownerCancelBooking = ownerCancelBooking;
    window.markBookingComplete = markBookingComplete;

    console.log('✅ App initialized successfully!');
}

function setupEventListeners() {
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        const formInputs = bookingForm.querySelectorAll('select, input');
        formInputs.forEach(input => {
            input.addEventListener('change', updateBookingSummary);
            input.addEventListener('input', updateBookingSummary);
        });
        bookingForm.addEventListener('submit', handleBookingSubmission);
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleOwnerLogin);
    }

    const statusFilter = document.getElementById('status-filter');
    const dashboardSearch = document.getElementById('dashboard-search');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterDashboardBookings);
    }
    if (dashboardSearch) {
        dashboardSearch.addEventListener('input', debounce(filterDashboardBookings, 300));
    }

    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
}

// Form Population Functions
function populateTimeSlots() {
    const timeSelect = document.getElementById('booking-time');
    if (!timeSelect) return;

    timeSelect.innerHTML = '<option value="">Select time</option>';
    appData.timeSlots.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = formatTime(time);
        timeSelect.appendChild(option);
    });
}

function populateDurations() {
    const durationSelect = document.getElementById('booking-duration');
    if (!durationSelect) return;

    durationSelect.innerHTML = '<option value="">Select duration</option>';
    appData.durations.forEach(duration => {
        const option = document.createElement('option');
        option.value = duration.value;
        option.textContent = duration.label;
        option.dataset.multiplier = duration.multiplier;
        durationSelect.appendChild(option);
    });
}

function formatTime(time) {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
}

// Booking Form Functions
function initializeBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        const dateField = document.getElementById('booking-date');
        if (dateField && !dateField.value) {
            const today = new Date().toISOString().split('T')[0];
            dateField.value = today;
        }
    }
    updateBookingSummary();
}

function updateBookingSummary() {
    const dateField = document.getElementById('booking-date');
    const timeField = document.getElementById('booking-time');
    const durationField = document.getElementById('booking-duration');
    const playerNameField = document.getElementById('player-name');
    const paymentMethodField = document.getElementById('payment-method');
    const detailsContainer = document.getElementById('booking-details');
    const totalCostElement = document.getElementById('total-cost');

    if (!dateField || !timeField || !durationField || !detailsContainer || !totalCostElement) {
        return;
    }

    const date = dateField.value;
    const time = timeField.value;
    const durationValue = durationField.value;
    const playerName = playerNameField ? playerNameField.value : '';
    const paymentMethod = paymentMethodField ? paymentMethodField.value : '';

    detailsContainer.innerHTML = '';
    totalCostElement.textContent = '0';

    if (!date || !time || !durationValue) {
        detailsContainer.innerHTML = '<div class="summary-item empty"><span>Select your booking details above</span></div>';
        return;
    }

    const duration = appData.durations.find(d => d.value == durationValue);
    const totalCost = appData.table.hourlyRate * duration.multiplier;

    const dateObj = new Date(date + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const details = [
        { label: 'Date', value: formattedDate, icon: '📅' },
        { label: 'Time', value: formatTime(time), icon: '⏰' },
        { label: 'Duration', value: duration.label, icon: '⏱️' },
        { label: 'Table', value: appData.table.name, icon: '🏓' },
        { label: 'Rate', value: `₹${appData.table.hourlyRate}/hour`, icon: '💰' }
    ];

    if (playerName.trim()) {
        details.splice(4, 0, { label: 'Player', value: playerName.trim(), icon: '👤' });
    }

    if (paymentMethod) {
        const payment = appData.paymentMethods.find(p => p.value === paymentMethod);
        if (payment) {
            details.push({ label: 'Payment', value: payment.label, icon: payment.icon });
        }
    }

    detailsContainer.innerHTML = details.map(detail => `
        <div class="summary-item">
            <span class="summary-icon">${detail.icon}</span>
            <span class="summary-label">${detail.label}:</span>
            <span class="summary-value">${detail.value}</span>
        </div>
    `).join('');

    totalCostElement.textContent = totalCost.toString();
}

function handleBookingSubmission(event) {
    event.preventDefault();
    showLoadingState(event.target.querySelector('button[type="submit"]'));

    const phone = document.getElementById('player-phone').value.trim();
    if (phone && !/^[0-9]{10}$/.test(phone)) {
        hideLoadingState(event.target.querySelector('button[type="submit"]'));
        showNotification('Please enter a valid 10-digit phone number or leave empty.', 'error');
        return;
    }

    const bookingData = {
        id: `STT${String(currentBookingId).padStart(3, '0')}`,
        date: document.getElementById('booking-date').value,
        time: document.getElementById('booking-time').value,
        duration: parseInt(document.getElementById('booking-duration').value),
        customerName: document.getElementById('player-name').value.trim(),
        phone: phone,
        paymentMethod: document.getElementById('payment-method').value,
        bookingStatus: 'active',
        bookingTime: new Date().toISOString(),
        paymentStatus: 'pending'
    };

    if (!validateBookingData(bookingData)) {
        hideLoadingState(event.target.querySelector('button[type="submit"]'));
        return;
    }

    if (hasBookingConflict(bookingData)) {
        hideLoadingState(event.target.querySelector('button[type="submit"]'));
        showNotification('This time slot is already booked. Please choose a different time.', 'error');
        return;
    }

    const duration = appData.durations.find(d => d.value === bookingData.duration);
    bookingData.amount = appData.table.hourlyRate * duration.multiplier;

    currentBookingData = bookingData;

    setTimeout(() => {
        hideLoadingState(event.target.querySelector('button[type="submit"]'));
        showPaymentModal(bookingData);
    }, 1000);
}

function validateBookingData(data) {
    const requiredFields = ['date', 'time', 'duration', 'customerName', 'paymentMethod'];
    for (const field of requiredFields) {
        if (!data[field]) {
            showNotification('Please fill in all required fields.', 'error');
            return false;
        }
    }

    const selectedDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
        showNotification('Please select a future date.', 'error');
        return false;
    }

    return true;
}

function hasBookingConflict(newBooking) {
    return bookings.some(booking =>
        booking.date === newBooking.date &&
        booking.time === newBooking.time &&
        booking.bookingStatus === 'active'
    );
}

// Payment Modal Functions
function showPaymentModal(bookingData) {
    const modal = document.getElementById('payment-modal');
    const cashSection = document.getElementById('cash-payment');
    const upiSection = document.getElementById('upi-payment');
    if (!modal || !cashSection || !upiSection) return;

    // Update amounts
    const cashAmountElements = document.querySelectorAll('#cash-amount, #cash-amount-text');
    const upiAmountElements = document.querySelectorAll('#upi-amount, #upi-amount-text');

    cashAmountElements.forEach(elem => elem.textContent = bookingData.amount);
    upiAmountElements.forEach(elem => elem.textContent = bookingData.amount);

    // Show appropriate payment section
    if (bookingData.paymentMethod === 'cash') {
        cashSection.classList.remove('hidden');
        upiSection.classList.add('hidden');
    } else {
        cashSection.classList.add('hidden');
        upiSection.classList.remove('hidden');
    }

    updateBookingConfirmationPreview(bookingData);
    modal.classList.remove('hidden');

    // Add smooth entrance animation
    const modalContainer = modal.querySelector('.modal-container');
    modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
    modalContainer.style.opacity = '0';
    setTimeout(() => {
        modalContainer.style.transform = 'scale(1) translateY(0)';
        modalContainer.style.opacity = '1';
    }, 50);
}

function updateBookingConfirmationPreview(bookingData) {
    const preview = document.getElementById('booking-confirmation-preview');
    if (!preview) return;

    const duration = appData.durations.find(d => d.value === bookingData.duration);
    const payment = appData.paymentMethods.find(p => p.value === bookingData.paymentMethod);
    const dateObj = new Date(bookingData.date + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const items = [
        { label: 'Booking ID', value: bookingData.id, icon: '🎫' },
        { label: 'Customer', value: bookingData.customerName, icon: '👤' },
        { label: 'Phone', value: bookingData.phone || 'Not provided', icon: '📞' },
        { label: 'Date', value: formattedDate, icon: '📅' },
        { label: 'Time', value: formatTime(bookingData.time), icon: '⏰' },
        { label: 'Duration', value: duration.label, icon: '⏱️' },
        { label: 'Payment', value: payment.label, icon: payment.icon },
        { label: 'Total', value: `₹${bookingData.amount}`, icon: '💰' }
    ];

    preview.innerHTML = items.map(item => `
        <div class="preview-item">
            <span class="preview-icon">${item.icon}</span>
            <span class="preview-label">${item.label}:</span>
            <span class="preview-value">${item.value}</span>
        </div>
    `).join('');
}

function completeBooking() {
    if (!currentBookingData) return;

    const confirmBtn = document.querySelector('.confirm-btn');
    showLoadingState(confirmBtn);

    setTimeout(() => {
        currentBookingData.paymentStatus = 'paid';
        bookings.push(currentBookingData);
        currentBookingId++;

        closePaymentModal();
        hideLoadingState(confirmBtn);

        showSuccessModal(
            'Booking Confirmed! 🎉',
            'Your table tennis session has been booked successfully.', [
                { label: 'Booking ID', value: currentBookingData.id, icon: '🎫' },
                { label: 'Date', value: new Date(currentBookingData.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), icon: '📅' },
                { label: 'Time', value: formatTime(currentBookingData.time), icon: '⏰' },
                { label: 'Duration', value: appData.durations.find(d => d.value === currentBookingData.duration).label, icon: '⏱️' },
                { label: 'Amount', value: `₹${currentBookingData.amount}`, icon: '💰' }
            ]
        );

        currentBookingData = null;

        // Clear form
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) {
            bookingForm.reset();
            const dateField = document.getElementById('booking-date');
            if (dateField) {
                const today = new Date().toISOString().split('T')[0];
                dateField.value = today;
            }
            updateBookingSummary();
        }
    }, 1500);
}

function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    if (modal) {
        const modalContainer = modal.querySelector('.modal-container');
        modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
        modalContainer.style.opacity = '0';
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 200);
    }
}

// Cancellation Functions
function searchBookingForCancellation() {
    const searchBtn = document.querySelector('.search-btn');
    showLoadingState(searchBtn);

    setTimeout(() => {
        const bookingId = document.getElementById('search-booking-id').value.trim().toUpperCase();
        const phone = document.getElementById('search-phone').value.trim();
        const resultsContainer = document.getElementById('booking-search-results');

        if (!bookingId && !phone) {
            hideLoadingState(searchBtn);
            showNotification('Please enter either Booking ID or Phone Number.', 'error');
            return;
        }

        let foundBookings = [];

        if (bookingId) {
            foundBookings = bookings.filter(booking =>
                booking.id.toUpperCase() === bookingId &&
                booking.bookingStatus === 'active'
            );
        } else if (phone) {
            if (!/^[0-9]{10}$/.test(phone)) {
                hideLoadingState(searchBtn);
                showNotification('Please enter a valid 10-digit phone number.', 'error');
                return;
            }
            foundBookings = bookings.filter(booking =>
                booking.phone === phone &&
                booking.bookingStatus === 'active'
            );
        }

        hideLoadingState(searchBtn);

        if (foundBookings.length === 0) {
            resultsContainer.innerHTML = `
                <div class="search-result glass-card">
                    <div class="result-header error">
                        <div class="result-icon">❌</div>
                        <h4>No Active Bookings Found</h4>
                    </div>
                    <p>Please check your Booking ID or Phone Number and try again.</p>
                </div>
            `;
            return;
        }

        resultsContainer.innerHTML = foundBookings.map(booking => {
            const duration = appData.durations.find(d => d.value === booking.duration);
            const payment = appData.paymentMethods.find(p => p.value === booking.paymentMethod);
            const dateObj = new Date(booking.date + 'T00:00:00');
            const formattedDate = dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric'
            });

            return `
                <div class="search-result glass-card">
                    <div class="result-header success">
                        <div class="result-icon">✅</div>
                        <h4>Booking Found!</h4>
                    </div>

                    <div class="booking-details-grid">
                        <div class="detail-item">
                            <span class="detail-icon">🎫</span>
                            <div>
                                <span class="detail-label">Booking ID</span>
                                <span class="detail-value">${booking.id}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">👤</span>
                            <div>
                                <span class="detail-label">Customer</span>
                                <span class="detail-value">${booking.customerName}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">📞</span>
                            <div>
                                <span class="detail-label">Phone</span>
                                <span class="detail-value">${booking.phone || 'Not provided'}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">📅</span>
                            <div>
                                <span class="detail-label">Date</span>
                                <span class="detail-value">${formattedDate}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">⏰</span>
                            <div>
                                <span class="detail-label">Time</span>
                                <span class="detail-value">${formatTime(booking.time)}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">⏱️</span>
                            <div>
                                <span class="detail-label">Duration</span>
                                <span class="detail-value">${duration.label}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">${payment.icon}</span>
                            <div>
                                <span class="detail-label">Payment</span>
                                <span class="detail-value">${payment.label}</span>
                            </div>
                        </div>
                        <div class="detail-item">
                            <span class="detail-icon">💰</span>
                            <div>
                                <span class="detail-label">Amount</span>
                                <span class="detail-value">₹${booking.amount}</span>
                            </div>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="cancel-booking-btn danger-btn" onclick="initiateCancellation('${booking.id}')">
                            <span class="btn-icon">❌</span>
                            <span>Cancel This Booking</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }, 1000);
}

function initiateCancellation(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    selectedBookingForCancellation = booking;

    const bookingDateTime = new Date(booking.date + 'T' + booking.time + ':00');
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60);

    let refundAmount = 0;
    let refundPercentage = 0;

    if (hoursUntilBooking >= appData.cancellationPolicy.freeUntil) {
        refundAmount = booking.amount;
        refundPercentage = 100;
    } else if (hoursUntilBooking > 0) {
        refundAmount = booking.amount * appData.cancellationPolicy.partialRefund;
        refundPercentage = 50;
    } else {
        refundAmount = 0;
        refundPercentage = 0;
    }

    const modal = document.getElementById('cancellation-modal');
    const detailsContainer = document.getElementById('cancellation-details');
    const originalAmountElement = document.getElementById('original-amount');
    const refundAmountElement = document.getElementById('refund-amount');

    if (!modal || !detailsContainer || !originalAmountElement || !refundAmountElement) return;

    const duration = appData.durations.find(d => d.value === booking.duration);
    const dateObj = new Date(booking.date + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    detailsContainer.innerHTML = `
        <div class="booking-details-grid">
            <div class="detail-item">
                <span class="detail-icon">🎫</span>
                <div>
                    <span class="detail-label">Booking ID</span>
                    <span class="detail-value">${booking.id}</span>
                </div>
            </div>
            <div class="detail-item">
                <span class="detail-icon">📅</span>
                <div>
                    <span class="detail-label">Date</span>
                    <span class="detail-value">${formattedDate}</span>
                </div>
            </div>
            <div class="detail-item">
                <span class="detail-icon">⏰</span>
                <div>
                    <span class="detail-label">Time</span>
                    <span class="detail-value">${formatTime(booking.time)}</span>
                </div>
            </div>
            <div class="detail-item">
                <span class="detail-icon">⏱️</span>
                <div>
                    <span class="detail-label">Duration</span>
                    <span class="detail-value">${duration.label}</span>
                </div>
            </div>
        </div>
        <div class="policy-info">
            <p><strong>Refund Policy:</strong> ${refundPercentage}% refund (${hoursUntilBooking >= 2 ? 'More than 2 hours before booking' : hoursUntilBooking > 0 ? 'Within 2 hours of booking time' : 'Past booking time'})</p>
        </div>
    `;

    originalAmountElement.textContent = booking.amount;
    refundAmountElement.textContent = refundAmount;

    modal.classList.remove('hidden');

    // Add smooth entrance animation
    const modalContainer = modal.querySelector('.modal-container');
    modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
    modalContainer.style.opacity = '0';
    setTimeout(() => {
        modalContainer.style.transform = 'scale(1) translateY(0)';
        modalContainer.style.opacity = '1';
    }, 50);
}

function confirmCancellation() {
    if (!selectedBookingForCancellation) return;

    const cancelBtn = document.querySelector('.cancel-booking-btn');
    showLoadingState(cancelBtn);

    setTimeout(() => {
        const bookingIndex = bookings.findIndex(b => b.id === selectedBookingForCancellation.id);
        if (bookingIndex === -1) return;

        const booking = bookings[bookingIndex];
        const bookingDateTime = new Date(booking.date + 'T' + booking.time + ':00');
        const now = new Date();
        const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60);

        let refundAmount = 0;
        if (hoursUntilBooking >= appData.cancellationPolicy.freeUntil) {
            refundAmount = booking.amount;
        } else if (hoursUntilBooking > 0) {
            refundAmount = booking.amount * appData.cancellationPolicy.partialRefund;
        }

        bookings[bookingIndex].bookingStatus = 'cancelled';
        bookings[bookingIndex].cancellationTime = new Date().toISOString();
        bookings[bookingIndex].refundAmount = refundAmount;

        closeCancellationModal();
        hideLoadingState(cancelBtn);

        showSuccessModal(
            'Booking Cancelled ✅',
            'Your booking has been cancelled successfully.', [
                { label: 'Booking ID', value: booking.id, icon: '🎫' },
                { label: 'Refund Amount', value: `₹${refundAmount}`, icon: '💰' },
                { label: 'Status', value: 'Cancelled', icon: '❌' }
            ]
        );

        selectedBookingForCancellation = null;
        clearCancellationSearch();
    }, 1500);
}

function closeCancellationModal() {
    const modal = document.getElementById('cancellation-modal');
    if (modal) {
        const modalContainer = modal.querySelector('.modal-container');
        modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
        modalContainer.style.opacity = '0';
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 200);
    }
}

function clearCancellationSearch() {
    const bookingIdField = document.getElementById('search-booking-id');
    const phoneField = document.getElementById('search-phone');
    const resultsContainer = document.getElementById('booking-search-results');

    if (bookingIdField) bookingIdField.value = '';
    if (phoneField) phoneField.value = '';
    if (resultsContainer) resultsContainer.innerHTML = '';
}

// Owner Dashboard Functions
function handleOwnerLogin(event) {
    event.preventDefault();
    const loginBtn = event.target.querySelector('button[type="submit"]');
    showLoadingState(loginBtn);

    setTimeout(() => {
        const password = document.getElementById('owner-password').value;

        if (password === appData.ownerPassword) {
            isOwnerLoggedIn = true;
            hideLoadingState(loginBtn);
            showDashboard();
        } else {
            hideLoadingState(loginBtn);
            showNotification('Incorrect password. Please try again.', 'error');
        }
    }, 1000);
}

function updateDashboardStats() {
    const totalBookingsElement = document.getElementById('total-bookings');
    const totalRevenueElement = document.getElementById('total-revenue');
    const activeBookingsElement = document.getElementById('active-bookings');
    const cancelledBookingsElement = document.getElementById('cancelled-bookings');

    if (!totalBookingsElement || !totalRevenueElement || !activeBookingsElement || !cancelledBookingsElement) return;

    const stats = {
        total: bookings.length,
        revenue: bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.amount, 0),
        active: bookings.filter(b => b.bookingStatus === 'active').length,
        cancelled: bookings.filter(b => b.bookingStatus === 'cancelled').length
    };

    // Animate numbers
    animateNumber(totalBookingsElement, stats.total);
    animateNumber(totalRevenueElement, stats.revenue);
    animateNumber(activeBookingsElement, stats.active);
    animateNumber(cancelledBookingsElement, stats.cancelled);
}

function displayDashboardBookings() {
    const bookingsContainer = document.getElementById('dashboard-bookings-list');
    if (!bookingsContainer) return;

    const sortedBookings = [...bookings].sort((a, b) => new Date(b.bookingTime) - new Date(a.bookingTime));

    if (sortedBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="empty-state glass-card">
                <div class="empty-icon">📋</div>
                <h3>No Bookings Yet</h3>
                <p>Bookings will appear here once customers make reservations.</p>
            </div>
        `;
        return;
    }

    bookingsContainer.innerHTML = sortedBookings.map(booking => {
                const duration = appData.durations.find(d => d.value === booking.duration);
                const payment = appData.paymentMethods.find(p => p.value === booking.paymentMethod);
                const dateObj = new Date(booking.date + 'T00:00:00');
                const formattedDate = dateObj.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });

                const statusConfig = {
                    active: { class: 'status-active', icon: '✅', label: 'ACTIVE' },
                    cancelled: { class: 'status-cancelled', icon: '❌', label: 'CANCELLED' },
                    completed: { class: 'status-completed', icon: '✓', label: 'COMPLETED' }
                };

                const status = statusConfig[booking.bookingStatus] || statusConfig.active;

                return `
            <div class="booking-card glass-card">
                <div class="booking-header">
                    <div class="booking-id">${booking.id}</div>
                    <div class="booking-status ${status.class}">
                        <span class="status-icon">${status.icon}</span>
                        <span>${status.label}</span>
                    </div>
                </div>

                <div class="booking-details-grid">
                    <div class="detail-item">
                        <span class="detail-icon">👤</span>
                        <div>
                            <span class="detail-label">Customer</span>
                            <span class="detail-value">${booking.customerName}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">📞</span>
                        <div>
                            <span class="detail-label">Phone</span>
                            <span class="detail-value">${booking.phone || 'Not provided'}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">📅</span>
                        <div>
                            <span class="detail-label">Date</span>
                            <span class="detail-value">${formattedDate}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">⏰</span>
                        <div>
                            <span class="detail-label">Time</span>
                            <span class="detail-value">${formatTime(booking.time)}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">⏱️</span>
                        <div>
                            <span class="detail-label">Duration</span>
                            <span class="detail-value">${duration.label}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">${payment.icon}</span>
                        <div>
                            <span class="detail-label">Payment</span>
                            <span class="detail-value">${payment.label}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">💰</span>
                        <div>
                            <span class="detail-label">Amount</span>
                            <span class="detail-value">₹${booking.amount}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">💳</span>
                        <div>
                            <span class="detail-label">Status</span>
                            <span class="detail-value">${booking.paymentStatus}</span>
                        </div>
                    </div>
                </div>

                ${booking.bookingStatus === 'active' ? `
                    <div class="booking-actions">
                        <button class="action-btn danger-btn" onclick="ownerCancelBooking('${booking.id}')">
                            <span class="btn-icon">❌</span>
                            <span>Cancel</span>
                        </button>
                        <button class="action-btn success-btn" onclick="markBookingComplete('${booking.id}')">
                            <span class="btn-icon">✅</span>
                            <span>Complete</span>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function filterDashboardBookings() {
    const statusFilter = document.getElementById('status-filter');
    const searchInput = document.getElementById('dashboard-search');

    if (!statusFilter || !searchInput) return;

    const filterStatus = statusFilter.value;
    const searchTerm = searchInput.value.toLowerCase();

    let filteredBookings = bookings;

    if (filterStatus) {
        filteredBookings = filteredBookings.filter(booking => booking.bookingStatus === filterStatus);
    }

    if (searchTerm) {
        filteredBookings = filteredBookings.filter(booking => 
            booking.id.toLowerCase().includes(searchTerm) ||
            booking.customerName.toLowerCase().includes(searchTerm) ||
            (booking.phone && booking.phone.includes(searchTerm))
        );
    }

    displayFilteredBookings(filteredBookings);
}

function displayFilteredBookings(filteredBookings) {
    const bookingsContainer = document.getElementById('dashboard-bookings-list');
    if (!bookingsContainer) return;

    if (filteredBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="empty-state glass-card">
                <div class="empty-icon">🔍</div>
                <h3>No Matching Bookings</h3>
                <p>No bookings match your current search criteria.</p>
            </div>
        `;
        return;
    }

    // Use the same display logic with filtered results
    const sortedBookings = [...filteredBookings].sort((a, b) => new Date(b.bookingTime) - new Date(a.bookingTime));

    bookingsContainer.innerHTML = sortedBookings.map(booking => {
        const duration = appData.durations.find(d => d.value === booking.duration);
        const payment = appData.paymentMethods.find(p => p.value === booking.paymentMethod);
        const dateObj = new Date(booking.date + 'T00:00:00');
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        const statusConfig = {
            active: { class: 'status-active', icon: '✅', label: 'ACTIVE' },
            cancelled: { class: 'status-cancelled', icon: '❌', label: 'CANCELLED' },
            completed: { class: 'status-completed', icon: '✓', label: 'COMPLETED' }
        };

        const status = statusConfig[booking.bookingStatus] || statusConfig.active;

        return `
            <div class="booking-card glass-card">
                <div class="booking-header">
                    <div class="booking-id">${booking.id}</div>
                    <div class="booking-status ${status.class}">
                        <span class="status-icon">${status.icon}</span>
                        <span>${status.label}</span>
                    </div>
                </div>

                <div class="booking-details-grid">
                    <div class="detail-item">
                        <span class="detail-icon">👤</span>
                        <div>
                            <span class="detail-label">Customer</span>
                            <span class="detail-value">${booking.customerName}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">📞</span>
                        <div>
                            <span class="detail-label">Phone</span>
                            <span class="detail-value">${booking.phone || 'Not provided'}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">📅</span>
                        <div>
                            <span class="detail-label">Date</span>
                            <span class="detail-value">${formattedDate}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">⏰</span>
                        <div>
                            <span class="detail-label">Time</span>
                            <span class="detail-value">${formatTime(booking.time)}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">⏱️</span>
                        <div>
                            <span class="detail-label">Duration</span>
                            <span class="detail-value">${duration.label}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">${payment.icon}</span>
                        <div>
                            <span class="detail-label">Payment</span>
                            <span class="detail-value">${payment.label}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">💰</span>
                        <div>
                            <span class="detail-label">Amount</span>
                            <span class="detail-value">₹${booking.amount}</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">💳</span>
                        <div>
                            <span class="detail-label">Status</span>
                            <span class="detail-value">${booking.paymentStatus}</span>
                        </div>
                    </div>
                </div>

                ${booking.bookingStatus === 'active' ? `
                    <div class="booking-actions">
                        <button class="action-btn danger-btn" onclick="ownerCancelBooking('${booking.id}')">
                            <span class="btn-icon">❌</span>
                            <span>Cancel</span>
                        </button>
                        <button class="action-btn success-btn" onclick="markBookingComplete('${booking.id}')">
                            <span class="btn-icon">✅</span>
                            <span>Complete</span>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function ownerCancelBooking(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking || booking.bookingStatus !== 'active') return;

    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    bookings[bookingIndex].bookingStatus = 'cancelled';
    bookings[bookingIndex].cancellationTime = new Date().toISOString();
    bookings[bookingIndex].refundAmount = booking.amount; // Full refund for owner cancellation

    updateDashboardStats();
    displayDashboardBookings();

    showNotification('Booking cancelled successfully.', 'success');
}

function markBookingComplete(bookingId) {
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) return;

    bookings[bookingIndex].bookingStatus = 'completed';
    bookings[bookingIndex].completionTime = new Date().toISOString();

    updateDashboardStats();
    displayDashboardBookings();

    showNotification('Booking marked as completed.', 'success');
}

// Success Modal Functions
function showSuccessModal(title, message, details = []) {
    const modal = document.getElementById('success-modal');
    const titleElement = document.getElementById('success-title');
    const messageElement = document.getElementById('success-message');
    const detailsElement = document.getElementById('success-details');

    if (!modal || !titleElement || !messageElement || !detailsElement) return;

    titleElement.textContent = title;
    messageElement.textContent = message;

    if (details.length > 0) {
        detailsElement.innerHTML = details.map(detail => `
            <div class="success-item">
                <span class="success-icon">${detail.icon}</span>
                <span class="success-label">${detail.label}:</span>
                <span class="success-value">${detail.value}</span>
            </div>
        `).join('');
    } else {
        detailsElement.innerHTML = '';
    }

    modal.classList.remove('hidden');

    // Add smooth entrance animation
    const modalContainer = modal.querySelector('.modal-container');
    modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
    modalContainer.style.opacity = '0';
    setTimeout(() => {
        modalContainer.style.transform = 'scale(1) translateY(0)';
        modalContainer.style.opacity = '1';
    }, 50);
}

function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        const modalContainer = modal.querySelector('.modal-container');
        modalContainer.style.transform = 'scale(0.9) translateY(-20px)';
        modalContainer.style.opacity = '0';
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 200);
    }
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    const typeIcons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };

    notification.innerHTML = `
        <span class="notification-icon">${typeIcons[type] || typeIcons.info}</span>
        <span class="notification-message">${message}</span>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);

    // Remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

function showLoadingState(button) {
    if (!button) return;
    button.classList.add('loading');
    button.disabled = true;
    const originalText = button.innerHTML;
    button.dataset.originalText = originalText;
    button.innerHTML = `
        <span class="loading-spinner"></span>
        <span>Loading...</span>
    `;
}

function hideLoadingState(button) {
    if (!button) return;
    button.classList.remove('loading');
    button.disabled = false;
    if (button.dataset.originalText) {
        button.innerHTML = button.dataset.originalText;
    }
}

function animateNumber(element, targetNumber, duration = 1000) {
    const startNumber = parseInt(element.textContent) || 0;
    const increment = (targetNumber - startNumber) / (duration / 16);
    let currentNumber = startNumber;

    const timer = setInterval(() => {
        currentNumber += increment;
        if ((increment > 0 && currentNumber >= targetNumber) || 
            (increment < 0 && currentNumber <= targetNumber)) {
            currentNumber = targetNumber;
            clearInterval(timer);
        }
        element.textContent = Math.round(currentNumber);
    }, 16);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);