let reportMode = 'date'; // 'date', 'week', 'month'

// 1. CHUYỂN ĐỔI CHẾ ĐỘ XEM BÁO CÁO
function setReportMode(mode) {
    reportMode = mode;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    
    document.getElementById('reportDate').style.display = (mode === 'month') ? 'none' : 'block';
    document.getElementById('reportMonth').style.display = (mode === 'month') ? 'block' : 'none';
    
    updateReport();
}

// 2. LOGIC BÁO CÁO CHUYÊN SÂU
function updateReport() {
    const tbody = document.getElementById('reportTableBody'); tbody.innerHTML = '';
    const dateVal = document.getElementById('reportDate').value;
    const monthVal = document.getElementById('reportMonth').value;
    const now = new Date();
    
    let rev = 0, nights = 0, srcD = { Page:0, Tiktok:0, Booking:0, Airbnb:0, "Giới thiệu":0 };
    let filteredBookings = [];

    // XÁC ĐỊNH KHOẢNG THỜI GIAN LỌC
    bookings.forEach((b, i) => {
        let isMatch = false;
        const bIn = b.in;
        
        if (reportMode === 'date') {
            isMatch = (dateVal === bIn);
        } else if (reportMode === 'month') {
            isMatch = bIn.startsWith(monthVal);
        } else if (reportMode === 'week') {
            // Lọc 7 ngày tính từ ngày được chọn
            let start = new Date(dateVal);
            let end = new Date(dateVal);
            end.setDate(end.getDate() + 7);
            let bDate = new Date(bIn);
            isMatch = (bDate >= start && bDate < end);
        }

        if (isMatch) {
            rev += b.total; nights += b.n; srcD[b.source] += b.total;
            filteredBookings.push({...b, originalIndex: i});
        }
    });

    // HIỂN THỊ BẢNG
    filteredBookings.forEach(b => {
        tbody.innerHTML += `<tr>
            <td><b>${b.room}</b></td>
            <td>${b.name}</td>
            <td>${b.in}</td>
            <td>${b.out}</td>
            <td>${b.total.toLocaleString()}đ</td>
            <td><button onclick="delB(${b.originalIndex})" class="btn-exit">✕</button></td>
        </tr>`;
    });

    // CẬP NHẬT STATS
    document.getElementById('totalR').innerText = rev.toLocaleString() + 'đ';
    let daysCount = (reportMode === 'month') ? 30 : (reportMode === 'week' ? 7 : 1);
    let rate = Math.round((nights / (10 * daysCount)) * 100) || 0;
    document.getElementById('totalO').innerText = rate + "%";
    
    drawCharts(srcD, rate);
    renderAlertSlider(); // Cập nhật slider cảnh báo
}

// 3. LOGIC CẢNH BÁO CHECK-IN 3 NGÀY (DẠNG SLIDE)
function renderAlertSlider() {
    const container = document.getElementById('alert-container');
    container.innerHTML = '';
    const today = new Date();
    const threeDaysLater = new Date();
    threeDaysLater.setDate(today.getDate() + 3);

    // Lọc khách sắp đến
    const alerts = bookings.filter(b => {
        let bDate = new Date(b.in);
        let todayStripped = new Date(today.toISOString().split('T')[0]);
        return (bDate >= todayStripped && bDate <= threeDaysLater);
    }).sort((a, b) => new Date(a.in) - new Date(b.in));

    if (alerts.length === 0) {
        container.innerHTML = '<span style="color:#999; padding:10px;">Không có khách sắp đến trong 3 ngày tới.</span>';
        return;
    }

    alerts.forEach(b => {
        const diffTime = new Date(b.in) - new Date(today.toISOString().split('T')[0]);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        let timeLabel = diffDays === 0 ? "HÔM NAY" : (diffDays === 1 ? "NGÀY MAI" : `Sau ${diffDays} ngày`);

        container.innerHTML += `
            <div class="alert-item">
                <b>${timeLabel} - ${b.room}</b>
                <span>Khách: ${b.name}</span><br>
                <span>Ngày: ${b.in}</span>
            </div>
        `;
    });
}

// Điều hướng Slide alert thủ công nếu cần
function moveAlertSlide(dir) {
    const wrapper = document.querySelector('.alert-slider-wrapper');
    wrapper.scrollBy({ left: dir * 160, behavior: 'smooth' });
}

// Khởi tạo mặc định khi vào app
function showApp() { 
    document.getElementById('auth-overlay').style.display='none'; 
    document.getElementById('main-content').style.display='block';
    const now = new Date();
    document.getElementById('reportDate').value = now.toISOString().split('T')[0];
    document.getElementById('reportMonth').value = now.toISOString().slice(0, 7);
    initSlideSelectors(); 
    renderSlideGrid(); 
    updateReport(); 
}