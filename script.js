// Calendar state
let calendarState = {
    currentDate: new Date(),
    selectedDate: null,
    selectionMode: 'day' // 'year', 'month', or 'day'
};

// timer for live age updates
let liveTimer = null;
let currentDob = null; // track selected date for live updates

document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dob').max = today;
    loadHistory();
    setupCalendarListeners();
    setupThemeToggle();
});

function setupCalendarListeners() {
    const datePickerBtn = document.getElementById('datePickerBtn');
    const calendarModal = document.getElementById('calendarModal');
    const closeBtn = document.getElementById('closeCalendar');
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    const monthYearTitle = document.getElementById('monthYear');

    // Open calendar
    datePickerBtn.addEventListener('click', function() {
        calendarState.selectionMode = 'day';
        calendarModal.classList.add('active');
        renderCalendar();
    });

    // Close calendar
    closeBtn.addEventListener('click', function() {
        calendarModal.classList.remove('active');
    });

    // Close when clicking outside modal
    calendarModal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });

    // Click on month/year title to select year
    monthYearTitle.addEventListener('click', function() {
        if (calendarState.selectionMode === 'day') {
            calendarState.selectionMode = 'year';
            renderCalendar();
        }
    });

    // Navigation
    prevBtn.addEventListener('click', function() {
        if (calendarState.selectionMode === 'year') {
            calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() - 12);
        } else if (calendarState.selectionMode === 'month') {
            calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() - 1);
        } else {
            calendarState.currentDate.setMonth(calendarState.currentDate.getMonth() - 1);
        }
        renderCalendar();
    });

    nextBtn.addEventListener('click', function() {
        if (calendarState.selectionMode === 'year') {
            calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() + 12);
        } else if (calendarState.selectionMode === 'month') {
            calendarState.currentDate.setFullYear(calendarState.currentDate.getFullYear() + 1);
        } else {
            calendarState.currentDate.setMonth(calendarState.currentDate.getMonth() + 1);
        }
        renderCalendar();
    });
}

function renderCalendar() {
    const year = calendarState.currentDate.getFullYear();
    const month = calendarState.currentDate.getMonth();
    const today = new Date();

    // Month names
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const datesContainer = document.getElementById('calendarDates');
    datesContainer.innerHTML = '';

    if (calendarState.selectionMode === 'year') {
        // Year selection view
        const startYear = Math.floor(year / 12) * 12;
        const endYear = startYear + 12;

        document.getElementById('monthYear').innerHTML = `<span style="cursor: pointer;">${startYear}-${endYear - 1}</span>`;
        document.getElementById('weekRange').textContent = 'Select Year';

        for (let y = startYear; y < endYear; y++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'date-btn year-btn';
            btn.textContent = y;

            if (y === year) {
                btn.classList.add('selected');
            }

            btn.addEventListener('click', function() {
                calendarState.currentDate.setFullYear(y);
                calendarState.selectionMode = 'month';
                renderCalendar();
            });

            datesContainer.appendChild(btn);
        }

    } else if (calendarState.selectionMode === 'month') {
        // Month selection view
        document.getElementById('monthYear').innerHTML = `<span style="cursor: pointer;">${year}</span>`;
        document.getElementById('weekRange').textContent = 'Select Month';

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        for (let m = 0; m < 12; m++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'date-btn month-btn';
            btn.textContent = months[m];

            if (m === month) {
                btn.classList.add('selected');
            }

            btn.addEventListener('click', function() {
                calendarState.currentDate.setMonth(m);
                calendarState.selectionMode = 'day';
                renderCalendar();
            });

            datesContainer.appendChild(btn);
        }

    } else {
        // Day selection view
        document.getElementById('monthYear').innerHTML = `<span style="cursor: pointer;">${monthNames[month]}, ${year}</span>`;

        // Get calendar info
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        // Update week range
        const firstDate = new Date(year, month, 1);
        const lastDate = new Date(year, month, daysInMonth);
        const weekStart = 'Week ' + firstDate.getDate();
        const weekEnd = lastDate.getDate();
        document.getElementById('weekRange').textContent = 'This week ' + weekStart + '-' + weekEnd;

        // Add previous month's dates (disabled)
        const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
        for (let i = adjustedFirstDay - 1; i >= 0; i--) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'date-btn';
            btn.textContent = daysInPrevMonth - i;
            btn.disabled = true;
            datesContainer.appendChild(btn);
        }

        // Add current month's dates
        const dobInput = document.getElementById('dob');
        const selectedDate = dobInput.value ? new Date(dobInput.value) : null;

        for (let day = 1; day <= daysInMonth; day++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'date-btn';
            btn.textContent = day;

            // Check if today
            if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                btn.classList.add('today');
            }

            // Check if selected
            if (selectedDate && year === selectedDate.getFullYear() && 
                month === selectedDate.getMonth() && day === selectedDate.getDate()) {
                btn.classList.add('selected');
            }

            btn.addEventListener('click', function() {
                selectDate(year, month, day);
            });

            datesContainer.appendChild(btn);
        }

        // Add next month's dates (disabled)
        const totalCells = datesContainer.children.length;
        const remainingCells = 42 - totalCells;
        for (let day = 1; day <= remainingCells; day++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'date-btn';
            btn.textContent = day;
            btn.disabled = true;
            datesContainer.appendChild(btn);
        }
    }
}

function selectDate(year, month, day) {
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateString = year + '-' + monthStr + '-' + dayStr;

    // Set hidden input
    document.getElementById('dob').value = dateString;

    // Format and display date
    const dateObj = new Date(year, month, day);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = dateObj.toLocaleDateString('en-US', options);

    // Update display input
    document.getElementById('dobDisplay').value = formattedDate;

    // Update selected date display
    const displayDiv = document.getElementById('selectedDateDisplay');
    displayDiv.innerHTML = '<i class="fas fa-check-circle"></i> ' + formattedDate;
    displayDiv.style.display = 'block';

    // Close modal
    document.getElementById('calendarModal').classList.remove('active');
}

function calculateAge() {
    const dobInput = document.getElementById('dob').value;
    
    if (!dobInput) {
        alert('Please select your date of birth');
        return;
    }

    const dob = new Date(dobInput);
    const today = new Date();
    currentDob = dob; // store for live updates

    // Validate date
    if (dob > today) {
        alert('Please select a date in the past');
        return;
    }

    // Get day of week when born
    const dayOfWeek = dob.toLocaleDateString('en-US', { weekday: 'long' });

    // Calculate years, months, and days
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    // Adjust for negative days
    if (days < 0) {
        months--;
        const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += previousMonth.getDate();
    }

    // Adjust for negative months
    if (months < 0) {
        years--;
        months += 12;
    }

    // Calculate total days lived
    const totalDays = Math.floor((today - dob) / (1000 * 60 * 60 * 24));

    // Display result
    document.getElementById('birthDay').textContent = dayOfWeek;
    document.getElementById('years').textContent = years;
    document.getElementById('months').textContent = months;
    document.getElementById('days').textContent = days;
    document.getElementById('totalDays').textContent = `Total days lived: ${totalDays.toLocaleString()} days`;
    document.getElementById('result').style.display = 'block';

    // Save to history
    saveToHistory(dobInput, years, months, days, dayOfWeek);

    // show additional info
    startLiveAge(dob);
    showBirthdayCountdown(dob);
    showFunFacts(totalDays);
}

// live age update logic
function startLiveAge(dob) {
    if (liveTimer) {
        clearInterval(liveTimer);
    }
    updateLiveAge(dob);
    liveTimer = setInterval(() => updateLiveAge(dob), 1000);
}

function updateLiveAge(dob) {
    const now = new Date();
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();
    let hours = now.getHours() - dob.getHours();
    let mins = now.getMinutes() - dob.getMinutes();
    let secs = now.getSeconds() - dob.getSeconds();

    if (secs < 0) { mins--; secs += 60; }
    if (mins < 0) { hours--; mins += 60; }
    if (hours < 0) { days--; hours += 24; }
    if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) { years--; months += 12; }

    document.getElementById('liveYears').textContent = years;
    document.getElementById('liveMonths').textContent = months;
    document.getElementById('liveDays').textContent = days;
    document.getElementById('liveHours').textContent = hours;
    document.getElementById('liveMinutes').textContent = mins;
    document.getElementById('liveSeconds').textContent = secs;

    document.getElementById('liveAge').style.display = 'block';

    // refresh countdown each tick (only days matter so it's cheap)
    if (currentDob) {
        showBirthdayCountdown(currentDob);
    }
}

function showBirthdayCountdown(dob) {
    const now = new Date();
    const currentYear = now.getFullYear();
    // determine next birthday by calendar month/day
    let next = new Date(currentYear, dob.getMonth(), dob.getDate());
    let diffDays;
    if (now.getMonth() === dob.getMonth() && now.getDate() === dob.getDate()) {
        diffDays = 0;
    } else {
        if (next < now) {
            next.setFullYear(currentYear + 1);
        }
        diffDays = Math.ceil((next - now) / (1000*60*60*24));
    }
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = next.toLocaleDateString('en-US', options);
    const weekday = next.toLocaleDateString('en-US', { weekday: 'long' });

    const cntDiv = document.getElementById('birthdayCountdown');
    if (diffDays === 0) {
        cntDiv.querySelector('.bd-days').textContent = 'Happy Birthday 🎉';
        cntDiv.querySelector('.bd-date').textContent = dateStr;
        cntDiv.querySelector('.bd-weekday').textContent = weekday;
    } else {
        cntDiv.querySelector('.bd-days').textContent = `${diffDays} day(s) remaining`;
        cntDiv.querySelector('.bd-date').textContent = dateStr;
        cntDiv.querySelector('.bd-weekday').textContent = weekday;
    }
    cntDiv.style.display = 'block';
}

function showFunFacts(totalDays) {
    const beatsPerMin = 70;
    const blinksPerMin = 15;
    const hoursSlept = totalDays * 8;
    const totalMins = totalDays * 24 * 60;
    const heartbeats = Math.round(totalMins * beatsPerMin);
    const blinks = Math.round(totalMins * blinksPerMin);

    const factsDiv = document.getElementById('funFacts');
    factsDiv.innerHTML = `<h3>Fun Facts</h3>
        <p>Approx. heartbeats: ${heartbeats.toLocaleString()}</p>
        <p>Approx. blinks: ${blinks.toLocaleString()}</p>
        <p>Hours slept (8h/day): ${hoursSlept.toLocaleString()}</p>`;
    factsDiv.style.display = 'block';
}

function setupThemeToggle() {
    const btn = document.getElementById('themeToggle');
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
        document.body.classList.add('dark-mode');
    }
    updateThemeIcon();
    btn.addEventListener('click', toggleTheme);
}

function updateThemeIcon() {
    const btn = document.getElementById('themeToggle');
    if (document.body.classList.contains('dark-mode')) {
        btn.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        btn.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

function toggleTheme() {
    const body = document.body;
    if (body.classList.contains('dark-mode')) {
        body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
    } else {
        body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    }
    updateThemeIcon();
}


function saveToHistory(dobInput, years, months, days, dayOfWeek) {
    let history = JSON.parse(localStorage.getItem('ageHistory')) || [];

    const today = new Date();
    const dobDate = new Date(dobInput);
    const dateString = dobDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    const historyEntry = {
        dob: dateString,
        dayOfWeek: dayOfWeek,
        age: `${years}y ${months}m ${days}d`,
        timestamp: today.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };

    // Add to beginning of array
    history.unshift(historyEntry);

    // Keep only last 20 entries
    if (history.length > 20) {
        history.pop();
    }

    localStorage.setItem('ageHistory', JSON.stringify(history));
    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('ageHistory')) || [];
    const historyList = document.getElementById('historyList');
    const clearBtn = document.getElementById('clearBtn');
    const compareBtn = document.getElementById('compareBtn');
    const resultDiv = document.getElementById('comparisonResult');

    // hide any previous comparison result when reloading
    if (resultDiv) {
        resultDiv.style.display = 'none';
        resultDiv.innerHTML = '';
    }

    historyList.innerHTML = '';

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No history yet</p>';
        clearBtn.style.display = 'none';
        compareBtn.style.display = 'none';
    } else {
        history.forEach((entry, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div style="display:flex; align-items:center; gap:8px;">
                    <input type="checkbox" class="compare-checkbox" data-index="${index}">
                    <div>
                        <div class="history-item-text">
                            <strong>DOB:</strong> ${entry.dob}
                            ${entry.dayOfWeek ? '<span class="day-of-week">(' + entry.dayOfWeek + ')</span>' : ''}
                        </div>
                        <div style="color: #999; font-size: 0.8em; margin-top: 5px;">
                            ${entry.timestamp}
                        </div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div class="history-item-age">${entry.age}</div>
                    <button class="delete-history-btn" onclick="deleteHistoryItem(${index})">Delete</button>
                </div>
            `;
            historyList.appendChild(historyItem);
        });
        clearBtn.style.display = 'block';
        compareBtn.style.display = 'inline-block';

        // attach listener to checkboxes
        const checkboxes = document.querySelectorAll('.compare-checkbox');
        checkboxes.forEach(cb => cb.addEventListener('change', updateCompareButtonState));
        updateCompareButtonState();
    }
}

function updateCompareButtonState() {
    const selected = document.querySelectorAll('.compare-checkbox:checked');
    const compareBtn = document.getElementById('compareBtn');
    const resultDiv = document.getElementById('comparisonResult');
    if (selected.length >= 2) {
        compareBtn.disabled = false;
    } else {
        compareBtn.disabled = true;
        if (resultDiv) {
            resultDiv.style.display = 'none';
            resultDiv.innerHTML = '';
        }
    }
}

function deleteHistoryItem(index) {
    let history = JSON.parse(localStorage.getItem('ageHistory')) || [];
    history.splice(index, 1);
    localStorage.setItem('ageHistory', JSON.stringify(history));
    loadHistory();
}

function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        localStorage.removeItem('ageHistory');
        loadHistory();
        document.getElementById('comparisonResult').style.display = 'none';
    }
}

// Compute age difference between two dates (dob1, dob2)
function computeAgeDifference(d1, d2) {
    // ensure d1 is earlier
    let start = new Date(d1);
    let end = new Date(d2);
    if (start > end) {
        [start, end] = [end, start];
    }
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
        months--;
        const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }
    return { years, months, days };
}

// Handler for compare button
function compareSelected() {
    const checked = Array.from(document.querySelectorAll('.compare-checkbox:checked'));
    if (checked.length < 2) return;

    const history = JSON.parse(localStorage.getItem('ageHistory')) || [];
    // take first two selected indices
    const idxs = checked.map(cb => parseInt(cb.dataset.index, 10));
    const entry1 = history[idxs[0]];
    const entry2 = history[idxs[1]];

    if (!entry1 || !entry2) return;

    // parse dob strings back to date object
    const parseDob = str => {
        // using Date constructor should handle 'Jan 1, 2020' etc
        return new Date(str);
    };
    const d1 = parseDob(entry1.dob);
    const d2 = parseDob(entry2.dob);

    const diff = computeAgeDifference(d1, d2);

    const resultDiv = document.getElementById('comparisonResult');
    resultDiv.innerHTML = `<strong>Difference between ${entry1.dob} and ${entry2.dob}:</strong> ` +
        `${diff.years} years, ${diff.months} months, ${diff.days} days`;
    resultDiv.style.display = 'block';
}
