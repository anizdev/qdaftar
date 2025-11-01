  // ==================== GLOBAL O'ZGARUVCHILAR ====================
        let currentUser = null;
        let users = JSON.parse(localStorage.getItem('qarz_daftar_users')) || [];
        let debts = JSON.parse(localStorage.getItem('qarz_daftar_debts')) || [];

        // ==================== DASTURNI BOSHLASH ====================
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                document.getElementById('loadingScreen').classList.add('hidden');
                showLoginPage();
                
                // Agar userlar bo'lmasa, default yaratish
                if (users.length === 0) {
                    createDefaultUsers();
                }
            }, 2000);
        });

       
            function createDefaultUsers() {
    // Default admin
    users.push({
        id: 'admin',
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString()
    });
    
    // Default user
    users.push({
        id: 'user1',
        username: 'beshqozon',
        password: '123456',
        shopName: 'Beshqozon Non Do\'koni',
        role: 'user',
        createdAt: new Date().toISOString()
    });
    
    saveUsers();
    console.log('Default foydalanuvchilar yaratildi');
}
        
        

        // ==================== SAQLASH FUNKTSIYALARI ====================
        function saveUsers() {
            localStorage.setItem('qarz_daftar_users', JSON.stringify(users));
        }

        function saveDebts() {
            localStorage.setItem('qarz_daftar_debts', JSON.stringify(debts));
        }

        // ==================== LOGIN FUNKTSIYALARI ====================
        function showLoginPage() {
            hideAllPages();
            document.getElementById('loginPage').classList.remove('hidden');
        }

        function hideAllPages() {
            document.getElementById('loadingScreen').classList.add('hidden');
            document.getElementById('loginPage').classList.add('hidden');
            document.getElementById('dashboard').classList.add('hidden');
        }

        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('loginError');

            const user = users.find(u => u.username === username && u.password === password);
            
            if (user) {
                currentUser = user;
                errorDiv.classList.add('hidden');
                showDashboard();
            } else {
                errorDiv.classList.remove('hidden');
            }
        });

        // ==================== DASHBOARD FUNKTSIYALARI ====================
        function showDashboard() {
            hideAllPages();
            document.getElementById('dashboard').classList.remove('hidden');
            
            // Set user info
            document.getElementById('shopName').textContent = currentUser.shopName;
            document.getElementById('userInfo').textContent = currentUser.username;
            document.getElementById('userAvatar').textContent = currentUser.username.charAt(0).toUpperCase();
            
            loadDashboardData();
            showTab('dashboard');
        }

        function showTab(tabName) {
            // Hide all content
            document.getElementById('contentDashboard').classList.add('hidden');
            document.getElementById('contentDebts').classList.add('hidden');
            document.getElementById('contentAdd').classList.add('hidden');
            
            // Reset all tabs
            document.getElementById('tabDashboard').classList.remove('bg-blue-500', 'text-white');
            document.getElementById('tabDebts').classList.remove('bg-blue-500', 'text-white');
            document.getElementById('tabAdd').classList.remove('bg-blue-500', 'text-white');
            document.getElementById('tabDashboard').classList.add('text-gray-500');
            document.getElementById('tabDebts').classList.add('text-gray-500');
            document.getElementById('tabAdd').classList.add('text-gray-500');
            
            // Show selected tab
            document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.remove('text-gray-500');
            document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.add('bg-blue-500', 'text-white');
            document.getElementById('content' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.remove('hidden');
            
            if (tabName === 'debts') {
                renderDebtsList();
            }
        }

        function loadDashboardData() {
            const userDebts = debts.filter(d => d.userId === currentUser.id);
            const totalDebt = userDebts.filter(d => d.status === 'active').reduce((sum, d) => sum + d.amount, 0);
            const totalPaid = userDebts.filter(d => d.status === 'paid').reduce((sum, d) => sum + d.amount, 0);
            const activeDebtsCount = userDebts.filter(d => d.status === 'active').length;
            const paidDebtsCount = userDebts.filter(d => d.status === 'paid').length;

            // Update dashboard cards
            document.getElementById('totalDebt').textContent = formatMoney(totalDebt);
            document.getElementById('totalPaid').textContent = formatMoney(totalPaid);
            document.getElementById('activeDebtsCount').textContent = activeDebtsCount;
            document.getElementById('paidDebtsCount').textContent = paidDebtsCount;
            document.getElementById('activeCountText').textContent = activeDebtsCount + ' ta';
            document.getElementById('paidCountText').textContent = paidDebtsCount + ' ta';

            // Update progress bars
            const totalCount = activeDebtsCount + paidDebtsCount;
            const activePercentage = totalCount > 0 ? (activeDebtsCount / totalCount) * 100 : 0;
            const paidPercentage = totalCount > 0 ? (paidDebtsCount / totalCount) * 100 : 0;

            document.getElementById('activeDebtsBar').style.width = activePercentage + '%';
            document.getElementById('paidDebtsBar').style.width = paidPercentage + '%';
        }

        // ==================== QARZLAR RO'YXATI ====================
        function renderDebtsList() {
            const debtsList = document.getElementById('debtsList');
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const userDebts = debts.filter(d => d.userId === currentUser.id);

            const filteredDebts = userDebts.filter(debt =>
                debt.customerName.toLowerCase().includes(searchTerm) ||
                (debt.phone && debt.phone.includes(searchTerm))
            );

            if (filteredDebts.length === 0) {
                debtsList.innerHTML = `
                    <div class="text-center py-12 text-gray-500">
                        <i class="fas fa-file-invoice-dollar text-6xl mb-4 text-gray-300"></i>
                        <h3 class="text-xl font-medium text-gray-600">Hozircha qarzlar mavjud emas</h3>
                        <p class="text-gray-500 mt-2">Yangi qarz qo'shish uchun "Yangi Qarz" bo'limiga o'ting</p>
                    </div>
                `;
                return;
            }

            debtsList.innerHTML = `
                <div class="overflow-x-auto">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mijoz</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefon</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Miqdor</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sana</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Holati</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider no-print">Harakatlar</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            ${filteredDebts.map((debt, index) => `
                                <tr class="hover:bg-gray-50 transition duration-200">
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="flex items-center">
                                            <div class="avatar-sm ${debt.status === 'paid' ? 'bg-green-500' : 'bg-yellow-500'}">
                                                ${debt.customerName.charAt(0).toUpperCase()}
                                            </div>
                                            <div class="ml-3">
                                                <div class="font-medium text-gray-900">${debt.customerName}</div>
                                                ${debt.notes ? `<div class="text-sm text-gray-500">${debt.notes}</div>` : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        ${debt.phone || '-'}
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="font-medium ${debt.status === 'paid' ? 'text-green-600' : 'text-red-600'}">
                                            ${formatMoney(debt.amount)}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        ${formatDate(debt.date)}
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                            debt.status === 'paid' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-yellow-100 text-yellow-800'
                                        }">
                                            <i class="fas ${debt.status === 'paid' ? 'fa-check-circle' : 'fa-clock'} mr-1"></i>
                                            ${debt.status === 'paid' ? 'Toʻlangan' : 'Qarzdor'}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium no-print">
                                        ${debt.status === 'active' ? `
                                            <button
                                                onclick="payDebt('${debt.id}')"
                                                class="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 mr-2 transition duration-200"
                                            >
                                                <i class="fas fa-check mr-1"></i>Toʻladi
                                            </button>
                                        ` : ''}
                                        <button 
                                            onclick="deleteDebt('${debt.id}')"
                                            class="text-red-600 hover:text-red-900 transition duration-200"
                                        >
                                            <i class="fas fa-trash mr-1"></i>O'chirish
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // ==================== QARZ QO'SHISH ====================
        document.getElementById('addDebtForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const customerName = document.getElementById('customerName').value;
            const phone = document.getElementById('customerPhone').value;
            const amount = parseFloat(document.getElementById('debtAmount').value);
            const notes = document.getElementById('debtNotes').value;

            if (customerName && amount) {
                const newDebt = {
                    id: Date.now().toString(),
                    userId: currentUser.id,
                    customerName: customerName,
                    phone: phone,
                    amount: amount,
                    notes: notes,
                    date: new Date().toISOString(),
                    status: 'active'
                };
                
                debts.push(newDebt);
                saveDebts();
                loadDashboardData();
                
                // Formani tozalash
                document.getElementById('addDebtForm').reset();
                
                showNotification('Qarz muvaffaqiyatli qo\'shildi!', 'success');
                showTab('dashboard');
            }
        });

        function payDebt(debtId) {
            debts = debts.map(debt => 
                debt.id === debtId ? { ...debt, status: 'paid' } : debt
            );
            saveDebts();
            loadDashboardData();
            renderDebtsList();
            
            showNotification('Qarz to\'langan deb belgilandi!', 'success');
        }

        function deleteDebt(debtId) {
            if (confirm('Haqiqatan ham bu qarzni o\'chirmoqchimisiz?')) {
                debts = debts.filter(debt => debt.id !== debtId);
                saveDebts();
                loadDashboardData();
                renderDebtsList();
                
                showNotification('Qarz muvaffaqiyatli o\'chirildi!', 'info');
            }
        }

        // ==================== EKSPORT VA PRINT ====================
        function exportToExcel() {
            const userDebts = debts.filter(d => d.userId === currentUser.id);
            
            if (userDebts.length === 0) {
                showNotification('Eksport qilish uchun ma\'lumot yo\'q!', 'warning');
                return;
            }

            let csv = 'Mijoz Ismi,Telefon,Miqdor,Sana,Holati,Izoh\n';
            
            userDebts.forEach(debt => {
                csv += `"${debt.customerName}","${debt.phone || ''}","${debt.amount}","${formatDate(debt.date)}","${debt.status === 'paid' ? 'To\'langan' : 'Qarzdor'}","${debt.notes || ''}"\n`;
            });

            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `qarzlar_${currentUser.shopName}_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showNotification('Excel fayli yuklab olindi!', 'success');
        }

        function printReport() {
            const userDebts = debts.filter(d => d.userId === currentUser.id);
            const totalDebt = userDebts.filter(d => d.status === 'active').reduce((sum, d) => sum + d.amount, 0);
            const totalPaid = userDebts.filter(d => d.status === 'paid').reduce((sum, d) => sum + d.amount, 0);

            // Prepare print data
            document.getElementById('printShopName').textContent = currentUser.shopName;
            document.getElementById('printDate').textContent = formatDate(new Date().toISOString());
            document.getElementById('printTotalDebt').textContent = formatMoney(totalDebt);
            document.getElementById('printTotalPaid').textContent = formatMoney(totalPaid);

            const printDebtsList = document.getElementById('printDebtsList');
            printDebtsList.innerHTML = userDebts.map(debt => `
                <tr>
                    <td class="border border-gray-300 px-4 py-2">${debt.customerName}</td>
                    <td class="border border-gray-300 px-4 py-2">${debt.phone || '-'}</td>
                    <td class="border border-gray-300 px-4 py-2 text-right">${formatMoney(debt.amount)}</td>
                    <td class="border border-gray-300 px-4 py-2">${formatDate(debt.date)}</td>
                    <td class="border border-gray-300 px-4 py-2">${debt.status === 'paid' ? 'To\'langan' : 'Qarzdor'}</td>
                </tr>
            `).join('');

            // Print
            window.print();
        }

        // ==================== YORDAMCHI FUNKTSIYALAR ====================
        function formatMoney(amount) {
            return new Intl.NumberFormat('uz-UZ').format(amount) + ' soʻm';
        }

        function formatDate(dateString) {
            return new Date(dateString).toLocaleDateString('uz-UZ');
        }

        function showNotification(message, type) {
            // Sizning notification tizimingiz
            alert(message); // Oddiy alert bilan ishlaymiz
        }

        function logout() {
            if (confirm('Tizimdan chiqishni xohlaysizmi?')) {
                currentUser = null;
                showLoginPage();
            }
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', function() {
            renderDebtsList();

        });
