// Enhanced Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.budgets = JSON.parse(localStorage.getItem('budgets')) || [];
        this.categories = {
            income: ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income'],
            expense: ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Education', 'Travel', 'Other Expense']
        };
        this.charts = {};
        this.currentTab = 'dashboard';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateCategories();
        this.showTab('dashboard');
        this.updateDashboard();
        this.renderTransactions();
        this.renderBudgets();
        this.updateReports();
        this.setCurrentDate();
        this.setupScrollHeader();
    }

    setupScrollHeader() {
        const header = document.querySelector('.header');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.showTab(tab);
            });
        });

        // Quick add form
        document.getElementById('quickAddForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleQuickAdd();
        });

        // Transaction form
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTransactionSubmit();
        });

        // Budget form
        document.getElementById('budgetForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleBudgetSubmit();
        });

        // Modal controls
        document.querySelectorAll('[data-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.currentTarget.dataset.modal;
                this.closeModal(modalId);
            });
        });

        document.getElementById('addTransactionBtn').addEventListener('click', () => {
            this.openModal('transactionModal');
        });

        document.getElementById('addBudgetBtn').addEventListener('click', () => {
            this.openModal('budgetModal');
        });

        // Filter controls
        document.getElementById('searchTransactions').addEventListener('input', () => {
            this.filterTransactions();
        });

        document.getElementById('filterType').addEventListener('change', () => {
            this.filterTransactions();
        });

        document.getElementById('filterCategory').addEventListener('change', () => {
            this.filterTransactions();
        });

        document.getElementById('filterDateFrom').addEventListener('change', () => {
            this.filterTransactions();
        });

        document.getElementById('filterDateTo').addEventListener('change', () => {
            this.filterTransactions();
        });

        // Category change in quick form
        document.getElementById('quickType').addEventListener('change', (e) => {
            this.updateCategoryOptions('quickCategory', e.target.value);
        });

        document.getElementById('transactionType').addEventListener('change', (e) => {
            this.updateCategoryOptions('transactionCategory', e.target.value);
        });

        // Export functionality
        document.getElementById('exportReportBtn').addEventListener('click', () => {
            this.exportReport();
        });

        // Report period change
        document.getElementById('reportPeriod').addEventListener('change', () => {
            this.updateReports();
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    showTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.style.transform = 'translateY(0)';
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.querySelector(`[data-tab="${tabName}"]`).style.transform = 'translateY(-3px)';

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        this.currentTab = tabName;

        // Update data based on tab
        if (tabName === 'dashboard') {
            this.updateDashboard();
        } else if (tabName === 'transactions') {
            this.renderTransactions();
        } else if (tabName === 'budget') {
            this.renderBudgets();
        } else if (tabName === 'reports') {
            this.updateReports();
        }
    }

    populateCategories() {
        const quickCategory = document.getElementById('quickCategory');
        const transactionCategory = document.getElementById('transactionCategory');
        const filterCategory = document.getElementById('filterCategory');
        const budgetCategory = document.getElementById('budgetCategory');

        // Clear existing options except first one
        [quickCategory, transactionCategory, budgetCategory].forEach(select => {
            while (select.children.length > 1) {
                select.removeChild(select.lastChild);
            }
        });

        // Add expense categories to budget category
        this.categories.expense.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            budgetCategory.appendChild(option);
        });

        // Add all categories to filter
        filterCategory.innerHTML = '<option value="">All Categories</option>';
        [...this.categories.income, ...this.categories.expense].forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterCategory.appendChild(option);
        });
    }

    updateCategoryOptions(selectId, type) {
        const select = document.getElementById(selectId);
        const categories = type ? this.categories[type] : [];

        // Clear existing options except first one
        while (select.children.length > 1) {
            select.removeChild(select.lastChild);
        }

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            select.appendChild(option);
        });
    }

    setCurrentDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('transactionDate').value = today;
    }

    handleQuickAdd() {
        const type = document.getElementById('quickType').value;
        const amount = parseFloat(document.getElementById('quickAmount').value);
        const category = document.getElementById('quickCategory').value;
        const description = document.getElementById('quickDescription').value;

        if (!type || !amount || !category || !description) {
            this.showNotification('Please fill all fields', 'error');
            return;
        }

        const transaction = {
            id: Date.now().toString(),
            type,
            amount,
            category,
            description,
            date: new Date().toISOString().split('T')[0],
            paymentMethod: 'cash',
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveData();
        this.updateDashboard();
        this.showNotification('Transaction added successfully!', 'success');
        
        // Reset form
        document.getElementById('quickAddForm').reset();
    }

    handleTransactionSubmit() {
        const type = document.getElementById('transactionType').value;
        const amount = parseFloat(document.getElementById('transactionAmount').value);
        const category = document.getElementById('transactionCategory').value;
        const description = document.getElementById('transactionDescription').value;
        const date = document.getElementById('transactionDate').value;
        const paymentMethod = document.getElementById('paymentMethod').value;

        if (!type || !amount || !category || !description || !date) {
            this.showNotification('Please fill all required fields', 'error');
            return;
        }

        const transaction = {
            id: Date.now().toString(),
            type,
            amount,
            category,
            description,
            date,
            paymentMethod,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveData();
        this.updateDashboard();
        this.renderTransactions();
        this.closeModal('transactionModal');
        this.showNotification('Transaction added successfully!', 'success');
        
        // Reset form
        document.getElementById('transactionForm').reset();
        this.setCurrentDate();
    }

    handleBudgetSubmit() {
        const category = document.getElementById('budgetCategory').value;
        const amount = parseFloat(document.getElementById('budgetAmount').value);
        const period = document.getElementById('budgetPeriod').value;

        if (!category || !amount || !period) {
            this.showNotification('Please fill all fields', 'error');
            return;
        }

        // Check if budget already exists for this category
        const existingBudget = this.budgets.find(b => b.category === category && b.period === period);
        if (existingBudget) {
            this.showNotification('Budget already exists for this category and period', 'error');
            return;
        }

        const budget = {
            id: Date.now().toString(),
            category,
            amount,
            period,
            spent: 0,
            timestamp: new Date().toISOString()
        };

        this.budgets.push(budget);
        this.saveData();
        this.renderBudgets();
        this.updateDashboard();
        this.closeModal('budgetModal');
        this.showNotification('Budget added successfully!', 'success');
        
        // Reset form
        document.getElementById('budgetForm').reset();
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveData();
            this.updateDashboard();
            this.renderTransactions();
            this.showNotification('Transaction deleted successfully!', 'success');
        }
    }

    deleteBudget(id) {
        if (confirm('Are you sure you want to delete this budget?')) {
            this.budgets = this.budgets.filter(b => b.id !== id);
            this.saveData();
            this.renderBudgets();
            this.updateDashboard();
            this.showNotification('Budget deleted successfully!', 'success');
        }
    }

    updateDashboard() {
        this.calculateStats();
        this.renderRecentTransactions();
        this.renderCategoryChart();
        this.renderMonthlyChart();
    }

    calculateStats() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        let totalIncome = 0;
        let totalExpenses = 0;
        let monthlyIncome = 0;
        let monthlyExpenses = 0;

        this.transactions.forEach(transaction => {
            const transactionDate = new Date(transaction.date);
            const amount = transaction.amount;

            if (transaction.type === 'income') {
                totalIncome += amount;
                if (transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear) {
                    monthlyIncome += amount;
                }
            } else {
                totalExpenses += amount;
                if (transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear) {
                    monthlyExpenses += amount;
                }
            }
        });

        const totalBalance = totalIncome - totalExpenses;
        
        // Calculate total budget
        const totalBudget = this.budgets.reduce((sum, budget) => {
            if (budget.period === 'monthly') {
                return sum + budget.amount;
            } else if (budget.period === 'quarterly') {
                return sum + (budget.amount / 3);
            } else if (budget.period === 'yearly') {
                return sum + (budget.amount / 12);
            }
            return sum;
        }, 0);

        const budgetLeft = totalBudget - monthlyExpenses;

        // Animate the numbers
        this.animateValue('totalBalance', 0, totalBalance, 1000);
        this.animateValue('totalIncome', 0, totalIncome, 1000);
        this.animateValue('totalExpenses', 0, totalExpenses, 1000);
        this.animateValue('budgetLeft', 0, budgetLeft, 1000);
    }

    animateValue(id, start, end, duration) {
        const element = document.getElementById(id);
        if (!element) return;
        
        const startText = element.textContent;
        const startValue = parseFloat(startText.replace(/[^0-9.-]+/g,"")) || start;
        
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = progress * (end - startValue) + startValue;
            element.textContent = this.formatCurrency(value);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    renderRecentTransactions() {
        const container = document.getElementById('recentTransactions');
        const recentTransactions = this.transactions.slice(0, 5);

        if (recentTransactions.length === 0) {
            container.innerHTML = '<p class="text-center" style="color: rgba(255,255,255,0.6); padding: 20px;">No transactions yet</p>';
            return;
        }

        container.innerHTML = recentTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon ${transaction.type}">
                        <i class="fas fa-${transaction.type === 'income' ? 'arrow-up' : 'arrow-down'}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.description}</h4>
                        <p>${transaction.category}</p>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    <div class="amount">${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}</div>
                    <div class="date">${this.formatDate(transaction.date)}</div>
                </div>
            </div>
        `).join('');
    }

    renderTransactions() {
        this.filterTransactions();
    }

    filterTransactions() {
        const search = document.getElementById('searchTransactions').value.toLowerCase();
        const typeFilter = document.getElementById('filterType').value;
        const categoryFilter = document.getElementById('filterCategory').value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = document.getElementById('filterDateTo').value;

        let filteredTransactions = this.transactions.filter(transaction => {
            const matchesSearch = transaction.description.toLowerCase().includes(search) ||
                                transaction.category.toLowerCase().includes(search);
            const matchesType = !typeFilter || transaction.type === typeFilter;
            const matchesCategory = !categoryFilter || transaction.category === categoryFilter;
            const matchesDateFrom = !dateFrom || transaction.date >= dateFrom;
            const matchesDateTo = !dateTo || transaction.date <= dateTo;

            return matchesSearch && matchesType && matchesCategory && matchesDateFrom && matchesDateTo;
        });

        this.renderTransactionsTable(filteredTransactions);
    }

    renderTransactionsTable(transactions) {
        const container = document.getElementById('transactionsList');

        if (transactions.length === 0) {
            container.innerHTML = '<p class="text-center" style="color: rgba(255,255,255,0.6); padding: 40px;">No transactions found</p>';
            return;
        }

        const table = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>Payment Method</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(transaction => `
                        <tr>
                            <td>${this.formatDate(transaction.date)}</td>
                            <td>
                                <span class="badge ${transaction.type}">
                                    ${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                                </span>
                            </td>
                            <td>${transaction.description}</td>
                            <td>${transaction.category}</td>
                            <td>${transaction.paymentMethod}</td>
                            <td class="${transaction.type}">
                                ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                            </td>
                            <td>
                                <div class="action-btns">
                                    <button class="action-btn edit" onclick="expenseTracker.editTransaction('${transaction.id}')">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="action-btn delete" onclick="expenseTracker.deleteTransaction('${transaction.id}')">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = table;
    }

    renderBudgets() {
        const container = document.getElementById('budgetList');
        const progressContainer = document.getElementById('budgetProgress');

        if (this.budgets.length === 0) {
            container.innerHTML = '<div class="glass-card"><p class="text-center" style="color: rgba(255,255,255,0.6);">No budgets set yet</p></div>';
            progressContainer.innerHTML = '<p class="text-center" style="color: rgba(255,255,255,0.6);">No budgets to display</p>';
            return;
        }

        // Calculate spent amounts for each budget
        const budgetsWithSpent = this.budgets.map(budget => {
            const spent = this.calculateBudgetSpent(budget);
            return { ...budget, spent };
        });

        // Render budget progress
        progressContainer.innerHTML = budgetsWithSpent.map(budget => {
            const percentage = (budget.spent / budget.amount) * 100;
            const progressClass = percentage > 90 ? 'danger' : percentage > 70 ? 'warning' : '';
            
            return `
                <div class="budget-item">
                    <div class="budget-item-header">
                        <h3>${budget.category}</h3>
                        <span class="budget-amount">${this.formatCurrency(budget.amount)} (${budget.period})</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <div class="budget-stats">
                        <span>Spent: ${this.formatCurrency(budget.spent)}</span>
                        <span>Remaining: ${this.formatCurrency(budget.amount - budget.spent)}</span>
                        <span>${percentage.toFixed(1)}% used</span>
                    </div>
                </div>
            `;
        }).join('');

        // Render budget list
        container.innerHTML = budgetsWithSpent.map(budget => {
            const percentage = (budget.spent / budget.amount) * 100;
            const progressClass = percentage > 90 ? 'danger' : percentage > 70 ? 'warning' : '';
            
            return `
                <div class="glass-card budget-item">
                    <div class="budget-item-header">
                        <h3>${budget.category}</h3>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <span class="budget-amount">${this.formatCurrency(budget.amount)}</span>
                            <button class="action-btn delete" onclick="expenseTracker.deleteBudget('${budget.id}')" title="Delete Budget">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <div class="budget-stats">
                        <span>Period: ${budget.period}</span>
                        <span>Spent: ${this.formatCurrency(budget.spent)}</span>
                        <span>Remaining: ${this.formatCurrency(budget.amount - budget.spent)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    calculateBudgetSpent(budget) {
        const now = new Date();
        let startDate, endDate;

        if (budget.period === 'monthly') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        } else if (budget.period === 'quarterly') {
            const quarter = Math.floor(now.getMonth() / 3);
            startDate = new Date(now.getFullYear(), quarter * 3, 1);
            endDate = new Date(now.getFullYear(), quarter * 3 + 3, 0);
        } else if (budget.period === 'yearly') {
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear(), 11, 31);
        }

        return this.transactions
            .filter(t => t.type === 'expense' && 
                        t.category === budget.category && 
                        new Date(t.date) >= startDate && 
                        new Date(t.date) <= endDate)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    renderCategoryChart() {
        const ctx = document.getElementById('categoryChartCanvas');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.categoryChart) {
            this.charts.categoryChart.destroy();
        }

        const expenses = this.transactions.filter(t => t.type === 'expense');
        const categoryData = {};

        expenses.forEach(transaction => {
            categoryData[transaction.category] = (categoryData[transaction.category] || 0) + transaction.amount;
        });

        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        const colors = this.generateChartColors(labels.length);

        this.charts.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    hoverBorderColor: 'rgba(255, 255, 255, 0.3)',
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${expenseTracker.formatCurrency(value)} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                },
                cutout: '70%'
            }
        });
    }

    renderMonthlyChart() {
        const ctx = document.getElementById('monthlyChartCanvas');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.monthlyChart) {
            this.charts.monthlyChart.destroy();
        }

        // Get last 6 months data
        const monthlyData = this.getMonthlyData(6);

        this.charts.monthlyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: monthlyData.labels,
                datasets: [
                    {
                        label: 'Income',
                        data: monthlyData.income,
                        borderColor: 'rgba(100, 255, 100, 0.8)',
                        backgroundColor: 'rgba(100, 255, 100, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 2,
                        pointBackgroundColor: 'rgba(100, 255, 100, 1)',
                        pointBorderColor: '#ffffff',
                        pointHoverRadius: 8,
                        pointHoverBorderWidth: 2
                    },
                    {
                        label: 'Expenses',
                        data: monthlyData.expenses,
                        borderColor: 'rgba(255, 100, 100, 0.8)',
                        backgroundColor: 'rgba(255, 100, 100, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 2,
                        pointBackgroundColor: 'rgba(255, 100, 100, 1)',
                        pointBorderColor: '#ffffff',
                        pointHoverRadius: 8,
                        pointHoverBorderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${expenseTracker.formatCurrency(context.raw)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#ffffff',
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    getMonthlyData(months) {
        const labels = [];
        const income = [];
        const expenses = [];
        const now = new Date();

        for (let i = months - 1; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            labels.push(monthName);

            const monthTransactions = this.transactions.filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate.getMonth() === date.getMonth() && 
                       transactionDate.getFullYear() === date.getFullYear();
            });

            const monthIncome = monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);

            const monthExpenses = monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);

            income.push(monthIncome);
            expenses.push(monthExpenses);
        }

        return { labels, income, expenses };
    }

    updateReports() {
        this.renderIncomeExpenseChart();
        this.renderSpendingCategoryChart();
        this.renderFinancialSummary();
        this.renderBudgetPerformance();
    }

    renderIncomeExpenseChart() {
        const ctx = document.getElementById('incomeExpenseChart');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.incomeExpenseChart) {
            this.charts.incomeExpenseChart.destroy();
        }

        const period = document.getElementById('reportPeriod').value;
        const data = this.getReportData(period);

        this.charts.incomeExpenseChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Income',
                        data: data.income,
                        backgroundColor: 'rgba(100, 255, 100, 0.7)',
                        borderColor: 'rgba(100, 255, 100, 1)',
                        borderWidth: 1,
                        borderRadius: 6,
                        hoverBackgroundColor: 'rgba(100, 255, 100, 0.9)'
                    },
                    {
                        label: 'Expenses',
                        data: data.expenses,
                        backgroundColor: 'rgba(255, 100, 100, 0.7)',
                        borderColor: 'rgba(255, 100, 100, 1)',
                        borderWidth: 1,
                        borderRadius: 6,
                        hoverBackgroundColor: 'rgba(255, 100, 100, 0.9)'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${expenseTracker.formatCurrency(context.raw)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        ticks: {
                            color: '#ffffff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        stacked: true,
                        ticks: {
                            color: '#ffffff',
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    renderSpendingCategoryChart() {
        const ctx = document.getElementById('spendingCategoryChart');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.spendingCategoryChart) {
            this.charts.spendingCategoryChart.destroy();
        }

        const period = document.getElementById('reportPeriod').value;
        const transactions = this.getTransactionsForPeriod(period);
        const expenses = transactions.filter(t => t.type === 'expense');
        
        const categoryData = {};
        expenses.forEach(transaction => {
            categoryData[transaction.category] = (categoryData[transaction.category] || 0) + transaction.amount;
        });

        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        const colors = this.generateChartColors(labels.length);

        this.charts.spendingCategoryChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    hoverBorderColor: 'rgba(255, 255, 255, 0.3)',
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${expenseTracker.formatCurrency(value)} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        });
    }

    generateChartColors(count) {
        const colors = [];
        const hueStep = 360 / count;
        
        for (let i = 0; i < count; i++) {
            const hue = i * hueStep;
            colors.push(`hsla(${hue}, 70%, 70%, 0.7)`);
        }
        
        return colors;
    }

    renderFinancialSummary() {
        const period = document.getElementById('reportPeriod').value;
        const transactions = this.getTransactionsForPeriod(period);
        
        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const totalExpenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const netIncome = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0 ? ((netIncome / totalIncome) * 100) : 0;
        
        const avgTransaction = transactions.length > 0 ? 
            (totalIncome + totalExpenses) / transactions.length : 0;

        const summary = [
            { label: 'Total Income', value: this.formatCurrency(totalIncome) },
            { label: 'Total Expenses', value: this.formatCurrency(totalExpenses) },
            { label: 'Net Income', value: this.formatCurrency(netIncome) },
            { label: 'Savings Rate', value: savingsRate.toFixed(1) + '%' },
            { label: 'Total Transactions', value: transactions.length.toString() },
            { label: 'Average Transaction', value: this.formatCurrency(avgTransaction) }
        ];

        const container = document.getElementById('financialSummary');
        container.innerHTML = summary.map(item => `
            <div class="summary-item">
                <span class="summary-label">${item.label}</span>
                <span class="summary-value">${item.value}</span>
            </div>
        `).join('');
    }

    renderBudgetPerformance() {
        const container = document.getElementById('budgetPerformance');
        
        if (this.budgets.length === 0) {
            container.innerHTML = '<p class="text-center" style="color: rgba(255,255,255,0.6);">No budgets to analyze</p>';
            return;
        }

        const budgetPerformance = this.budgets.map(budget => {
            const spent = this.calculateBudgetSpent(budget);
            const percentage = (spent / budget.amount) * 100;
            const status = percentage > 100 ? 'Over Budget' : 
                          percentage > 90 ? 'Near Limit' : 
                          percentage > 70 ? 'On Track' : 'Under Budget';
            
            return {
                category: budget.category,
                budget: budget.amount,
                spent: spent,
                percentage: percentage,
                status: status
            };
        });

        container.innerHTML = `
            <div class="budget-performance-grid">
                ${budgetPerformance.map(item => `
                    <div class="budget-performance-item">
                        <h4>${item.category}</h4>
                        <div class="performance-stats">
                            <div class="stat">
                                <span>Budget:</span>
                                <span>${this.formatCurrency(item.budget)}</span>
                            </div>
                            <div class="stat">
                                <span>Spent:</span>
                                <span>${this.formatCurrency(item.spent)}</span>
                            </div>
                            <div class="stat">
                                <span>Status:</span>
                                <span class="status ${item.status.toLowerCase().replace(' ', '-')}">${item.status}</span>
                            </div>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${item.percentage > 90 ? 'danger' : item.percentage > 70 ? 'warning' : ''}" 
                                 style="width: ${Math.min(item.percentage, 100)}%"></div>
                        </div>
                        <span class="percentage">${item.percentage.toFixed(1)}%</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getReportData(period) {
        const transactions = this.getTransactionsForPeriod(period);
        
        if (period === 'month') {
            // Weekly data for current month
            return this.getWeeklyData(transactions);
        } else if (period === 'quarter') {
            // Monthly data for current quarter
            return this.getMonthlyDataForQuarter(transactions);
        } else if (period === 'year') {
            // Monthly data for current year
            return this.getMonthlyDataForYear(transactions);
        }
        
        return { labels: [], income: [], expenses: [] };
    }

    getWeeklyData(transactions) {
        const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        const income = [0, 0, 0, 0];
        const expenses = [0, 0, 0, 0];

        transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const weekIndex = Math.min(Math.floor(date.getDate() / 7), 3);
            
            if (transaction.type === 'income') {
                income[weekIndex] += transaction.amount;
            } else {
                expenses[weekIndex] += transaction.amount;
            }
        });

        return { labels: weeks, income, expenses };
    }

    getMonthlyDataForQuarter(transactions) {
        const now = new Date();
        const quarter = Math.floor(now.getMonth() / 3);
        const months = [];
        const income = [];
        const expenses = [];

        for (let i = 0; i < 3; i++) {
            const monthIndex = quarter * 3 + i;
            const monthName = new Date(now.getFullYear(), monthIndex, 1)
                .toLocaleDateString('en-US', { month: 'short' });
            months.push(monthName);

            const monthTransactions = transactions.filter(t => {
                const date = new Date(t.date);
                return date.getMonth() === monthIndex;
            });

            income.push(monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0));
            
            expenses.push(monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0));
        }

        return { labels: months, income, expenses };
    }

    getMonthlyDataForYear(transactions) {
        const now = new Date();
        const months = [];
        const income = [];
        const expenses = [];

        for (let i = 0; i < 12; i++) {
            const monthName = new Date(now.getFullYear(), i, 1)
                .toLocaleDateString('en-US', { month: 'short' });
            months.push(monthName);

            const monthTransactions = transactions.filter(t => {
                const date = new Date(t.date);
                return date.getMonth() === i && date.getFullYear() === now.getFullYear();
            });

            income.push(monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0));
            
            expenses.push(monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0));
        }

        return { labels: months, income, expenses };
    }

    getTransactionsForPeriod(period) {
        const now = new Date();
        
        return this.transactions.filter(transaction => {
            const date = new Date(transaction.date);
            
            if (period === 'month') {
                return date.getMonth() === now.getMonth() && 
                       date.getFullYear() === now.getFullYear();
            } else if (period === 'quarter') {
                const currentQuarter = Math.floor(now.getMonth() / 3);
                const transactionQuarter = Math.floor(date.getMonth() / 3);
                return transactionQuarter === currentQuarter && 
                       date.getFullYear() === now.getFullYear();
            } else if (period === 'year') {
                return date.getFullYear() === now.getFullYear();
            }
            
            return true;
        });
    }

    exportReport() {
        const period = document.getElementById('reportPeriod').value;
        const transactions = this.getTransactionsForPeriod(period);
        
        const csvContent = this.generateCSV(transactions);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `expense-report-${period}-${new Date().toISOString().split('T')[0]}.csv`;
        
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        this.showNotification('Report exported successfully!', 'success');
    }

    generateCSV(transactions) {
        const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method'];
        const rows = transactions.map(t => [
            t.date,
            t.type,
            t.category,
            t.description,
            t.amount,
            t.paymentMethod
        ]);
        
        return [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
    }

    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (!transaction) return;

        // Populate form with transaction data
        document.getElementById('transactionType').value = transaction.type;
        document.getElementById('transactionAmount').value = transaction.amount;
        document.getElementById('transactionDescription').value = transaction.description;
        document.getElementById('transactionDate').value = transaction.date;
        document.getElementById('paymentMethod').value = transaction.paymentMethod;

        // Update category options and select
        this.updateCategoryOptions('transactionCategory', transaction.type);
        setTimeout(() => {
            document.getElementById('transactionCategory').value = transaction.category;
        }, 100);

        // Change modal title and form behavior
        document.getElementById('transactionModalTitle').textContent = 'Edit Transaction';
        
        // Remove existing transaction before saving
        const form = document.getElementById('transactionForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.handleTransactionSubmit();
            
            // Reset form behavior
            form.onsubmit = (e) => {
                e.preventDefault();
                this.handleTransactionSubmit();
            };
            document.getElementById('transactionModalTitle').textContent = 'Add Transaction';
        };

        this.openModal('transactionModal');
    }

    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Reset forms
        if (modalId === 'transactionModal') {
            document.getElementById('transactionForm').reset();
            document.getElementById('transactionModalTitle').textContent = 'Add Transaction';
            this.setCurrentDate();
            
            // Reset form behavior
            const form = document.getElementById('transactionForm');
            form.onsubmit = (e) => {
                e.preventDefault();
                this.handleTransactionSubmit();
            };
        } else if (modalId === 'budgetModal') {
            document.getElementById('budgetForm').reset();
        }
    }

    saveData() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
        localStorage.setItem('budgets', JSON.stringify(this.budgets));
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(el => el.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
}

// Initialize the application
let expenseTracker;
document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
});