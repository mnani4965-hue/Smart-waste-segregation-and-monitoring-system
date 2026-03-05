const STORAGE_KEYS = {
    users: 'wm_users',
    bins: 'wm_bins',
    records: 'wm_records',
    alerts: 'wm_alerts'
};

const DEFAULT_DATA = {
    users: [
        { id: 1, username: 'admin', password: 'admin123', role: 'Admin' },
        { id: 2, username: 'staff1', password: 'staff123', role: 'Staff' }
    ],
    bins: [
        { id: 1, location: 'Main Canteen', capacity_kg: 50, current_fill: 0, status: 'Empty' },
        { id: 2, location: 'Hostel A Block', capacity_kg: 30, current_fill: 0, status: 'Empty' },
        { id: 3, location: 'Computer Lab 1', capacity_kg: 20, current_fill: 0, status: 'Empty' }
    ],
    records: [],
    alerts: []
};

function seedData() {
    if (!localStorage.getItem(STORAGE_KEYS.users)) {
        localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(DEFAULT_DATA.users));
    }
    if (!localStorage.getItem(STORAGE_KEYS.bins)) {
        localStorage.setItem(STORAGE_KEYS.bins, JSON.stringify(DEFAULT_DATA.bins));
    }
    if (!localStorage.getItem(STORAGE_KEYS.records)) {
        localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(DEFAULT_DATA.records));
    }
    if (!localStorage.getItem(STORAGE_KEYS.alerts)) {
        localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(DEFAULT_DATA.alerts));
    }
}

function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function exportAllData() {
    const payload = {
        exported_at: new Date().toISOString(),
        users: getData(STORAGE_KEYS.users),
        bins: getData(STORAGE_KEYS.bins),
        records: getData(STORAGE_KEYS.records),
        alerts: getData(STORAGE_KEYS.alerts)
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `smart-waste-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
}

function importAllData(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            const keys = ['users', 'bins', 'records', 'alerts'];
            for (const key of keys) {
                if (!Array.isArray(parsed[key])) {
                    alert(`Invalid backup file: "${key}" is missing or invalid.`);
                    return;
                }
            }

            saveData(STORAGE_KEYS.users, parsed.users);
            saveData(STORAGE_KEYS.bins, parsed.bins);
            saveData(STORAGE_KEYS.records, parsed.records);
            saveData(STORAGE_KEYS.alerts, parsed.alerts);
            alert('Backup imported successfully.');
            loadDashboard();
        } catch (err) {
            alert('Could not import file. Please use a valid JSON backup.');
        }
    };
    reader.readAsText(file);
}

function resetLocalData() {
    if (!confirm('This will erase local bins, logs and alerts on this browser. Continue?')) {
        return;
    }

    saveData(STORAGE_KEYS.bins, DEFAULT_DATA.bins);
    saveData(STORAGE_KEYS.records, DEFAULT_DATA.records);
    saveData(STORAGE_KEYS.alerts, DEFAULT_DATA.alerts);
    alert('Local project data has been reset.');
    loadDashboard();
}

function nextId(items) {
    if (items.length === 0) return 1;
    return Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}

seedData();

const user = JSON.parse(localStorage.getItem('user'));
if (!user) {
    window.location.href = 'index.html';
}

if (user.role === 'Admin') {
    document.getElementById('adminSection').style.display = 'block';
}

document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

function loadBins() {
    const bins = getData(STORAGE_KEYS.bins);
    const select = document.getElementById('binSelect');
    const list = document.getElementById('binList');

    select.innerHTML = '';
    list.innerHTML = '<h4>Active Bins</h4>';

    bins.forEach((bin) => {
        const option = document.createElement('option');
        option.value = bin.id;
        option.textContent = `${bin.location} (Max: ${bin.capacity_kg}kg)`;
        select.appendChild(option);

        const item = document.createElement('div');
        item.style.marginBottom = '10px';
        item.style.padding = '10px';
        item.style.background = 'rgba(255,255,255,0.05)';
        item.style.borderRadius = '8px';
        item.innerHTML = `
            <div>
                <strong>${bin.location}</strong><br>
                <small>${Number(bin.current_fill).toFixed(1)}kg / ${bin.capacity_kg}kg (${bin.status})</small>
            </div>
        `;
        list.appendChild(item);
    });
}

function loadLogs() {
    const logs = getData(STORAGE_KEYS.records)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);

    const tableBody = document.getElementById('logTableBody');
    tableBody.innerHTML = '';

    logs.forEach((log) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(log.timestamp).toLocaleString()}</td>
            <td>${log.location}</td>
            <td>${log.category}</td>
            <td>${Number(log.weight).toFixed(1)} kg</td>
        `;
        tableBody.appendChild(row);
    });
}

function loadAlerts() {
    const alerts = getData(STORAGE_KEYS.alerts)
        .filter((alert) => alert.status === 'Unread')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const container = document.getElementById('alertContainer');

    if (alerts.length === 0) {
        container.innerHTML = 'No new alerts.';
        return;
    }

    container.innerHTML = '';
    alerts.forEach((alert) => {
        const div = document.createElement('div');
        div.className = 'alert-item';
        div.innerText = `${new Date(alert.created_at).toLocaleTimeString()}: ${alert.message}`;
        container.appendChild(div);
    });
}

document.getElementById('recordForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const categories = ['Bio-degradable', 'Plastic', 'Paper', 'Metal'];
    const binId = Number(document.getElementById('binSelect').value);
    const category = document.getElementById('categorySelect').value;
    const weight = Number(document.getElementById('weightInput').value);

    if (!categories.includes(category)) {
        alert('Invalid waste category.');
        return;
    }

    if (!Number.isFinite(weight) || weight <= 0) {
        alert('Weight must be a positive number.');
        return;
    }

    const bins = getData(STORAGE_KEYS.bins);
    const records = getData(STORAGE_KEYS.records);
    const alerts = getData(STORAGE_KEYS.alerts);
    const selectedBin = bins.find((bin) => Number(bin.id) === binId);

    if (!selectedBin) {
        alert('Selected bin was not found.');
        return;
    }

    selectedBin.current_fill = Number(selectedBin.current_fill) + weight;
    if (selectedBin.current_fill >= Number(selectedBin.capacity_kg)) {
        selectedBin.status = 'Full';
        alerts.push({
            id: nextId(alerts),
            bin_id: selectedBin.id,
            message: `Alert: The bin at ${selectedBin.location} is now FULL!`,
            created_at: new Date().toISOString(),
            status: 'Unread'
        });
    } else if (selectedBin.current_fill > Number(selectedBin.capacity_kg) * 0.8) {
        selectedBin.status = 'Nearly Full';
    } else if (selectedBin.current_fill > 0) {
        selectedBin.status = 'Normal';
    } else {
        selectedBin.status = 'Empty';
    }

    records.push({
        id: nextId(records),
        user_id: user.id,
        bin_id: selectedBin.id,
        category,
        weight,
        location: selectedBin.location,
        timestamp: new Date().toISOString()
    });

    saveData(STORAGE_KEYS.bins, bins);
    saveData(STORAGE_KEYS.records, records);
    saveData(STORAGE_KEYS.alerts, alerts);

    alert('Data recorded successfully!');
    loadDashboard();
    e.target.reset();
});

let wasteChart;
function updateChart() {
    const logs = getData(STORAGE_KEYS.records);
    const categories = ['Bio-degradable', 'Plastic', 'Paper', 'Metal'];
    const totals = [0, 0, 0, 0];

    logs.forEach((log) => {
        const idx = categories.indexOf(log.category);
        if (idx !== -1) totals[idx] += Number(log.weight);
    });

    const ctx = document.getElementById('wasteChart').getContext('2d');
    if (wasteChart) wasteChart.destroy();

    wasteChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                data: totals,
                backgroundColor: ['#4caf50', '#2196f3', '#ffeb3b', '#9e9e9e'],
                borderColor: '#1e1e1e',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Waste Collected by Category (kg)',
                    color: '#e0e0e0'
                },
                legend: {
                    labels: { color: '#e0e0e0' }
                }
            }
        }
    });
}

if (user.role === 'Admin') {
    document.getElementById('binForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const location = document.getElementById('binLocation').value.trim();
        const capacity = Number(document.getElementById('binCapacity').value);
        if (!location || !Number.isFinite(capacity) || capacity <= 0) {
            alert('Provide a valid location and capacity.');
            return;
        }

        const bins = getData(STORAGE_KEYS.bins);
        bins.push({
            id: nextId(bins),
            location,
            capacity_kg: capacity,
            current_fill: 0,
            status: 'Empty'
        });
        saveData(STORAGE_KEYS.bins, bins);

        alert('New bin added successfully!');
        loadDashboard();
        e.target.reset();
    });
}

function loadDashboard() {
    loadBins();
    loadLogs();
    loadAlerts();
    updateChart();
}

const exportDataBtn = document.getElementById('exportDataBtn');
if (exportDataBtn) {
    exportDataBtn.addEventListener('click', exportAllData);
}

const importDataBtn = document.getElementById('importDataBtn');
const importDataInput = document.getElementById('importDataInput');
if (importDataBtn && importDataInput) {
    importDataBtn.addEventListener('click', () => importDataInput.click());
    importDataInput.addEventListener('change', (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        importAllData(file);
        event.target.value = '';
    });
}

const resetDataBtn = document.getElementById('resetDataBtn');
if (resetDataBtn) {
    resetDataBtn.addEventListener('click', resetLocalData);
}

loadDashboard();
setInterval(loadAlerts, 30000);
