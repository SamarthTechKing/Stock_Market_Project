// Portfolio data storage
let portfolio = JSON.parse(localStorage.getItem("portfolio")) || [];
let nextId = parseInt(localStorage.getItem("nextId")) || 1;

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  renderPortfolio();
  updateSummary();
});

// Save portfolio to localStorage
function savePortfolio() {
  localStorage.setItem("portfolio", JSON.stringify(portfolio));
  localStorage.setItem("nextId", nextId.toString());
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

// Format percentage
function formatPercentage(percentage) {
  return (percentage >= 0 ? "+" : "") + percentage.toFixed(2) + "%";
}

// Calculate stock metrics
function calculateStockMetrics(stock) {
  const totalCost = stock.shares * stock.buyPrice;
  const currentValue = stock.shares * stock.currentPrice;
  const gainLoss = currentValue - totalCost;
  const percentage = totalCost > 0 ? (gainLoss / totalCost) * 100 : 0;

  return {
    totalCost,
    currentValue,
    gainLoss,
    percentage,
  };
}

// Update portfolio summary
function updateSummary() {
  let totalInvested = 0;
  let totalValue = 0;
  let totalGainLoss = 0;

  portfolio.forEach((stock) => {
    const metrics = calculateStockMetrics(stock);
    totalInvested += metrics.totalCost;
    totalValue += metrics.currentValue;
    totalGainLoss += metrics.gainLoss;
  });

  const totalPercentage =
    totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  // Update DOM elements
  document.getElementById("totalValue").textContent =
    formatCurrency(totalValue);
  document.getElementById("totalInvested").textContent =
    formatCurrency(totalInvested);
  document.getElementById("stockCount").textContent = portfolio.length;

  const gainLossElement = document.getElementById("totalGainLoss");
  const percentageElement = document.getElementById("totalPercentage");

  gainLossElement.textContent = formatCurrency(totalGainLoss);
  percentageElement.textContent = formatPercentage(totalPercentage);

  // Update colors based on gain/loss
  const isPositive = totalGainLoss >= 0;
  gainLossElement.className = `value ${isPositive ? "positive" : "negative"}`;
  percentageElement.className = `percentage ${
    isPositive ? "positive" : "negative"
  }`;
}

// Render portfolio stocks
function renderPortfolio() {
  const stocksList = document.getElementById("stocksList");

  if (portfolio.length === 0) {
    stocksList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>No stocks in your portfolio yet</h3>
                <p>Add your first stock to start tracking your investments</p>
            </div>
        `;
    return;
  }

  stocksList.innerHTML = portfolio
    .map((stock) => {
      const metrics = calculateStockMetrics(stock);
      const isPositive = metrics.gainLoss >= 0;

      return `
            <div class="stock-card">
                <div class="stock-header">
                    <div class="stock-info">
                        <h3>${stock.symbol}</h3>
                        <p>${stock.name}</p>
                    </div>
                    <div class="stock-actions">
                        <button class="btn-sm btn-edit" onclick="openEditStockModal(${
                          stock.id
                        })">Edit</button>
                        <button class="btn-sm btn-delete" onclick="deleteStock(${
                          stock.id
                        })">Delete</button>
                    </div>
                </div>
                <div class="stock-metrics">
                    <div class="metric">
                        <div class="metric-label">Shares</div>
                        <div class="metric-value">${stock.shares}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Buy Price</div>
                        <div class="metric-value">${formatCurrency(
                          stock.buyPrice
                        )}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Current Price</div>
                        <div class="metric-value">${formatCurrency(
                          stock.currentPrice
                        )}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Total Cost</div>
                        <div class="metric-value">${formatCurrency(
                          metrics.totalCost
                        )}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Current Value</div>
                        <div class="metric-value">${formatCurrency(
                          metrics.currentValue
                        )}</div>
                    </div>
                    <div class="metric">
                        <div class="metric-label">Gain/Loss</div>
                        <div class="metric-value ${
                          isPositive ? "positive" : "negative"
                        }">
                            ${formatCurrency(
                              metrics.gainLoss
                            )} (${formatPercentage(metrics.percentage)})
                        </div>
                    </div>
                </div>
            </div>
        `;
    })
    .join("");
}

// Modal functions
function openAddStockModal() {
  document.getElementById("addStockModal").classList.add("show");
}

function closeAddStockModal() {
  document.getElementById("addStockModal").classList.remove("show");
  document.getElementById("addStockForm").reset();
}

function openEditStockModal(stockId) {
  const stock = portfolio.find((s) => s.id === stockId);
  if (!stock) return;

  document.getElementById("editStockId").value = stock.id;
  document.getElementById("editShares").value = stock.shares;
  document.getElementById("editBuyPrice").value = stock.buyPrice;
  document.getElementById("editCurrentPrice").value = stock.currentPrice;

  document.getElementById("editStockModal").classList.add("show");
}

function closeEditStockModal() {
  document.getElementById("editStockModal").classList.remove("show");
  document.getElementById("editStockForm").reset();
}

// Add stock
function addStock(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const symbol = document.getElementById("symbol").value.toUpperCase();
  const name = document.getElementById("name").value;
  const shares = parseFloat(document.getElementById("shares").value);
  const buyPrice = parseFloat(document.getElementById("buyPrice").value);
  const currentPrice = parseFloat(
    document.getElementById("currentPrice").value
  );

  // Check if stock already exists
  if (portfolio.some((stock) => stock.symbol === symbol)) {
    alert("Stock with this symbol already exists in your portfolio!");
    return;
  }

  const newStock = {
    id: nextId++,
    symbol,
    name,
    shares,
    buyPrice,
    currentPrice,
  };

  portfolio.push(newStock);
  savePortfolio();
  renderPortfolio();
  updateSummary();
  closeAddStockModal();

  // Show success message
  showNotification(`${symbol} added to your portfolio!`, "success");
}

// Update stock
function updateStock(event) {
  event.preventDefault();

  const stockId = parseInt(document.getElementById("editStockId").value);
  const shares = parseFloat(document.getElementById("editShares").value);
  const buyPrice = parseFloat(document.getElementById("editBuyPrice").value);
  const currentPrice = parseFloat(
    document.getElementById("editCurrentPrice").value
  );

  const stockIndex = portfolio.findIndex((s) => s.id === stockId);
  if (stockIndex === -1) return;

  portfolio[stockIndex] = {
    ...portfolio[stockIndex],
    shares,
    buyPrice,
    currentPrice,
  };

  savePortfolio();
  renderPortfolio();
  updateSummary();
  closeEditStockModal();

  showNotification("Stock updated successfully!", "success");
}

// Delete stock
function deleteStock(stockId) {
  const stock = portfolio.find((s) => s.id === stockId);
  if (!stock) return;

  if (
    confirm(
      `Are you sure you want to remove ${stock.symbol} from your portfolio?`
    )
  ) {
    portfolio = portfolio.filter((s) => s.id !== stockId);
    savePortfolio();
    renderPortfolio();
    updateSummary();

    showNotification(`${stock.symbol} removed from portfolio!`, "success");
  }
}

// Show notification (simple implementation)
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === "success" ? "#10b981" : "#3b82f6"};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;

  // Add animation styles
  const style = document.createElement("style");
  style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
  document.head.appendChild(style);

  document.body.appendChild(notification);

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideOutRight 0.3s ease";
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Close modals when clicking outside
window.addEventListener("click", function (event) {
  const addModal = document.getElementById("addStockModal");
  const editModal = document.getElementById("editStockModal");

  if (event.target === addModal) {
    closeAddStockModal();
  }
  if (event.target === editModal) {
    closeEditStockModal();
  }
});

// Handle escape key to close modals
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeAddStockModal();
    closeEditStockModal();
  }
});
