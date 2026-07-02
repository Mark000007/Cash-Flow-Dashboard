// ==========================================
// Select DOM Elements
// ==========================================

const themeButton = document.getElementById("theme-btn");
const themeIcon = document.getElementById("theme-icon");

const salaryForm = document.getElementById("salary-form");
const expenseForm = document.getElementById("expense-form");

const salaryInput = document.getElementById("salary");
const expenseNameInput = document.getElementById("expense-name");
const expenseAmountInput = document.getElementById("expense-amount");

const salaryDisplay = document.getElementById("salary-display");
const expenseDisplay = document.getElementById("expense-display");
const balanceDisplay = document.getElementById("balance-display");

const expenseTableBody = document.getElementById("expense-table-body");

const errorMessage = document.getElementById("error-message");
const downloadReport = document.getElementById("download-report");

// ==========================================
// Application State
// ==========================================

let salary = 0;
let expenses = [];
let expenseChart;

function formatCurrency(value) {
    return `₹${value.toFixed(2)}`;
}

// ==========================================
// Dark Mode
// ==========================================

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    themeIcon.classList.toggle("fa-moon", !isDark);
    themeIcon.classList.toggle("fa-sun", isDark);
});

function saveData() {
    localStorage.setItem("salary", JSON.stringify(salary));
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

// ==========================================
// Salary Form
// ==========================================

salaryForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const value = Number(salaryInput.value);

    if (value <= 0 || isNaN(value)) {
        errorMessage.textContent = "Please enter a valid salary.";
        return;
    }

    errorMessage.textContent = "";
    salary = value;

    refreshAllDisplays();
    saveData();

    salaryInput.value = "";

});

// ==========================================
// Refresh Dashboard (salary/expense/balance cards, table, chart)
// ==========================================

function refreshAllDisplays() {

    salaryDisplay.textContent = formatCurrency(salary);

    let totalExpense = 0;
    for (const expense of expenses) {
        totalExpense += expense.amount;
    }

    expenseDisplay.textContent = formatCurrency(totalExpense);

    const balance = salary - totalExpense;
    balanceDisplay.textContent = formatCurrency(balance);

    if (salary > 0 && balance <= salary * 0.1) {
        balanceDisplay.style.color = "red";
        errorMessage.textContent = "⚠ Warning! Your remaining balance is below 10% of your salary.";
    } else {
        balanceDisplay.style.color = "#2563eb";
        errorMessage.textContent = "";
    }

    expenseTableBody.innerHTML = "";
    expenses.forEach(addExpenseToTable);

    updateChart();
}

// Kept as a thin wrapper in case anything else still calls it.
function updateBalance() {
    refreshAllDisplays();
}

// ==========================================
// Update Chart
// ==========================================

function updateChart() {

    let totalExpense = 0;
    for (const expense of expenses) {
        totalExpense += expense.amount;
    }

    const remainingBalance = salary - totalExpense;

    const ctx = document.getElementById("expense-chart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Remaining Balance", "Total Expenses"],
            datasets: [{
                data: [remainingBalance, totalExpense],
                backgroundColor: ["#22c55e", "#ef4444"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });

}

// ==========================================
// Expense Form
// ==========================================

expenseForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const expenseName = expenseNameInput.value.trim();
    const expenseAmount = Number(expenseAmountInput.value);

    if (
        expenseName === "" ||
        expenseAmount <= 0 ||
        isNaN(expenseAmount)
    ) {
        errorMessage.textContent = "Please enter valid expense details.";
        return;
    }

    errorMessage.textContent = "";

    const expense = {
        name: expenseName,
        amount: expenseAmount
    };

    expenses.push(expense);

    refreshAllDisplays();
    saveData();

    expenseNameInput.value = "";
    expenseAmountInput.value = "";

});

// ==========================================
// Add Expense To Table
// ==========================================

function addExpenseToTable(expense) {

    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = expense.name; // textContent avoids HTML injection

    const amountCell = document.createElement("td");
    amountCell.textContent = formatCurrency(expense.amount);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function () {
        const index = expenses.indexOf(expense);
        if (index !== -1) {
            expenses.splice(index, 1);
        }
        refreshAllDisplays();
        saveData();
    });

    actionCell.appendChild(deleteButton);

    row.appendChild(nameCell);
    row.appendChild(amountCell);
    row.appendChild(actionCell);

    expenseTableBody.appendChild(row);

}

// ==========================================
// Load Data
// ==========================================

function loadData() {

    const savedSalary = localStorage.getItem("salary");
    const savedExpenses = localStorage.getItem("expenses");

    if (savedSalary) {
        salary = JSON.parse(savedSalary);
    }

    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }

    refreshAllDisplays();

}

// ==========================================
// Download PDF Report
// ==========================================

downloadReport.addEventListener("click", function () {

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("Cash Flow Report", 20, 20);

    const today = new Date().toLocaleDateString();
    doc.text(`Date: ${today}`, 20, 30);

    doc.setFontSize(12);
    doc.text(`Total Salary: Rs. ${salary.toFixed(2)}`, 20, 40);

    let totalExpense = 0;
    expenses.forEach(expense => {
        totalExpense += expense.amount;
    });

    doc.text(`Total Expenses: Rs. ${totalExpense.toFixed(2)}`, 20, 50);

    const balance = salary - totalExpense;
    doc.text(`Remaining Balance: Rs. ${balance.toFixed(2)}`, 20, 60);

    doc.text("Expense List:", 20, 80);

    let y = 90;
    expenses.forEach((expense, index) => {
        doc.text(
            `${index + 1}. ${expense.name} - Rs. ${expense.amount.toFixed(2)}`,
            20,
            y
        );
        y += 10;
    });

    doc.save("Cash-Flow-Report.pdf");

});

// ==========================================
// Initialize App
// ==========================================

loadData();
