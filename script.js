  document.addEventListener('DOMContentLoaded', function() {
        // Set today's date as default
        document.getElementById('date').valueAsDate = new Date();
        
        // Get DOM elements
        const transactionForm = document.getElementById('transaction-form');
        const transactionList = document.getElementById('transaction-list');
        const balanceElement = document.getElementById('balance');
        const incomeElement = document.getElementById('income');
        const expensesElement = document.getElementById('expenses');
        
        // Initialize transactions array
        let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        
        // Initialize chart
        const expenseChart = new Chart(document.getElementById('expenseChart'), {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
                        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF',
                        '#7CFC00', '#20B2AA', '#FF00FF', '#FFD700'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
        
        // Add transaction
        transactionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = document.getElementById('title').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const type = document.getElementById('type').value;
            const category = document.getElementById('category').value;
            const date = document.getElementById('date').value;
            
            const transaction = {
                id: Date.now(),
                title,
                amount,
                type,
                category,
                date
            };
            
            transactions.push(transaction);
            updateLocalStorage();
            updateUI();
            
            // Reset form
            transactionForm.reset();
            document.getElementById('date').valueAsDate = new Date();
        });
        
        // Remove transaction
        function removeTransaction(id) {
            transactions = transactions.filter(transaction => transaction.id !== id);
            updateLocalStorage();
            updateUI();
        }
        
        // Update local storage
        function updateLocalStorage() {
            localStorage.setItem('transactions', JSON.stringify(transactions));
        }
        
        // Update UI
        function updateUI() {
            transactionList.innerHTML = '';
            
            if (transactions.length === 0) {
                transactionList.innerHTML = '<li class="no-transactions">No transactions yet. Add one!</li>';
            } else {
                transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
                
                transactions.forEach(transaction => {
                    const li = document.createElement('li');
                    li.className = `transaction-item ${transaction.type}`;
                    
                    const formattedDate = new Date(transaction.date).toLocaleDateString();
                    
                    li.innerHTML = `
                        <div class="transaction-info">
                            <div class="transaction-title">${transaction.title}</div>
                            <div class="transaction-category">${transaction.category}</div>
                            <div class="transaction-date">${formattedDate}</div>
                        </div>
                        <div class="transaction-amount ${transaction.type}">
                            ${transaction.type === 'income' ? '+' : '-'}₹${Math.abs(transaction.amount).toFixed(2)}
                        </div>
                        <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    `;
                    
                    transactionList.appendChild(li);
                });
            }
            
            updateBalances();
            updateChart();
        }
        
        // Update balances
        function updateBalances() {
            const income = transactions
                .filter(transaction => transaction.type === 'income')
                .reduce((total, transaction) => total + transaction.amount, 0);
            
            const expenses = transactions
                .filter(transaction => transaction.type === 'expense')
                .reduce((total, transaction) => total + transaction.amount, 0);
            
            const balance = income - expenses;
            
            incomeElement.textContent = `₹${income.toFixed(2)}`;
            expensesElement.textContent = `₹${expenses.toFixed(2)}`;
            balanceElement.textContent = `₹${balance.toFixed(2)}`;
            
            balanceElement.style.color = balance >= 0 ? '#28a745' : '#dc3545';
        }
        
        // Update chart
        function updateChart() {
            const expenseCategories = {};
            
            transactions
                .filter(transaction => transaction.type === 'expense')
                .forEach(transaction => {
                    if (expenseCategories[transaction.category]) {
                        expenseCategories[transaction.category] += transaction.amount;
                    } else {
                        expenseCategories[transaction.category] = transaction.amount;
                    }
                });
            
            const categories = Object.keys(expenseCategories);
            const amounts = Object.values(expenseCategories);
            
            expenseChart.data.labels = categories;
            expenseChart.data.datasets[0].data = amounts;
            expenseChart.update();
        }
        
        window.removeTransaction = removeTransaction;
        
        updateUI();
    });