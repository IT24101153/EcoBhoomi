// ====== GLOBAL VARIABLES ======
let items = [];
let labours = [];
let itemCounter = 1;

// ====== THEME / DATE SETUP ======
function updateThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta || !window.matchMedia) return;

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    meta.setAttribute('content', isDark ? '#020617' : '#e8f5e9');
}

// ====== SET DATE TO TODAY ======
document.addEventListener("DOMContentLoaded", function() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById("quoteDate");
    if (dateInput && !dateInput.value) {
        dateInput.value = today;
    }

    updateThemeColor();

    if (window.matchMedia) {
        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        if (mql.addEventListener) {
            mql.addEventListener('change', updateThemeColor);
        } else if (mql.addListener) {
            mql.addListener(updateThemeColor);
        }
    }

    calculateTotals();
});

// ====== ADD ITEM FUNCTION ======
function addItem() {
    const itemName = document.getElementById("itemName").value.trim();
    const quantity = parseFloat(document.getElementById("quantity").value);
    const price = parseFloat(document.getElementById("price").value);

    if (!itemName || isNaN(quantity) || isNaN(price)) {
        alert("Please fill item name, quantity, and price.");
        return;
    }

    const total = quantity * price;

    items.push({
        number: itemCounter,
        name: itemName,
        quantity,
        price,
        total
    });

    itemCounter++;
    renderItems();

    // Clear fields
    document.getElementById("itemName").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("price").value = "";
}

// ====== REMOVE ITEM ======
function removeItem(index) {
    items.splice(index, 1);
    renderItems();
}

// ====== RENDER ITEMS ======
function renderItems() {
    const tableBody = document.getElementById("itemTable");
    tableBody.innerHTML = "";

    let subtotal = 0;

    items.forEach((item, index) => {
        subtotal += item.total;

        const row = `
            <tr>
                <td>${item.number}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>Rs. ${item.price.toFixed(2)}</td>
                <td>Rs. ${item.total.toFixed(2)}</td>
                <td><button onclick="removeItem(${index})" style="background:red;">Remove</button></td>
            </tr>
        `;

        tableBody.innerHTML += row;
    });

    document.getElementById("grandTotal").innerText = subtotal.toFixed(2);
    calculateTotals();
}

// ====== ADD LABOUR FUNCTION ======
function addLabour() {
    const costPerDay = parseFloat(document.getElementById("labourCostPerDay").value);
    const daysWorked = parseFloat(document.getElementById("daysWorked").value);

    if (isNaN(costPerDay) || isNaN(daysWorked) || costPerDay <= 0 || daysWorked <= 0) {
        alert("Please fill cost per day and days worked with valid numbers.");
        return;
    }

    const total = costPerDay * daysWorked;

    labours.push({
        costPerDay,
        daysWorked,
        total
    });

    renderLabours();

    // Clear fields
    document.getElementById("labourCostPerDay").value = "";
    document.getElementById("daysWorked").value = "";
}

// ====== REMOVE LABOUR ======
function removeLabour(index) {
    labours.splice(index, 1);
    renderLabours();
}

// ====== RENDER LABOUR TABLE ======
function renderLabours() {
    const tableBody = document.getElementById("labourTableBody");
    const labourTable = document.getElementById("labourTable");
    tableBody.innerHTML = "";

    if (labours.length === 0) {
        labourTable.style.display = "none";
    } else {
        labourTable.style.display = "table";
        
        labours.forEach((labour, index) => {
            const row = `
                <tr>
                    <td>Rs. ${labour.costPerDay.toFixed(2)}</td>
                    <td>${labour.daysWorked}</td>
                    <td>Rs. ${labour.total.toFixed(2)}</td>
                    <td><button onclick="removeLabour(${index})" style="background:red;">Remove</button></td>
                </tr>
            `;

            tableBody.innerHTML += row;
        });
    }

    calculateTotals();
}

// ====== CALCULATE TOTALS ======
function calculateTotals() {
    let subtotal = items.reduce((sum, item) => sum + item.total, 0);
    let labourTotal = labours.reduce((sum, labour) => sum + labour.total, 0);
    const transportCost = parseFloat(document.getElementById("transportCost").value) || 0;
    const finalTotal = subtotal + labourTotal + transportCost;

    document.getElementById("labourDisplay").innerText = labourTotal.toFixed(2);
    document.getElementById("transportDisplay").innerText = transportCost.toFixed(2);
    document.getElementById("finalTotal").innerText = finalTotal.toFixed(2);
}

// ====== DOWNLOAD PDF ======
function downloadPDF() {

    if (items.length === 0) {
        alert("Add at least one item before downloading.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const customerName = document.getElementById("customerName").value;
    const phone = document.getElementById("phone").value;
    const location = document.getElementById("location").value;
    const quoteDate = document.getElementById("quoteDate").value;

    let y = 20;

    // ====== ADD LOGO ======
    const logo = new Image();
    logo.src = "logo.png"; // Make sure logo.png is in the same folder
    logo.onload = function() {
        doc.addImage(logo, 'PNG', 20, 10, 40, 40); // x, y, width, height

        y = 60; // move below logo

        // Company Header
        doc.setFontSize(18);
        doc.text("Eco Bhoomi Landscaping PVT LTD", 70, y - 35);

        y += 5;
        doc.setFontSize(12);
        doc.text("Phone: 0726408906", 70, y - 25);

        y += 20;

        // Quote Date
        if (quoteDate) {
            const dateObj = new Date(quoteDate);
            const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            doc.text("Date: " + formattedDate, 20, y);
            y += 8;
        }

        // Customer Info
        doc.text("Customer Name: " + customerName, 20, y);
        y += 8;
        doc.text("Phone: " + phone, 20, y);
        y += 8;
        doc.text("Location: " + location, 20, y);

        y += 15;

        // Table Header
        doc.setFontSize(13);
        doc.text("Items", 20, y);
        y += 10;

        doc.setFontSize(11);
        doc.text("#", 20, y);
        doc.text("Item", 30, y);
        doc.text("Qty", 90, y);
        doc.text("Price", 110, y);
        doc.text("Total", 150, y);

        y += 5;
        doc.line(20, y, 190, y);
        y += 8;

        let subtotal = 0;

        items.forEach(item => {
            subtotal += item.total;

            doc.text(item.number.toString(), 20, y);
            doc.text(item.name, 30, y);
            doc.text(item.quantity.toString(), 90, y);
            doc.text("Rs. " + item.price.toFixed(2), 110, y);
            doc.text("Rs. " + item.total.toFixed(2), 150, y);

            y += 8;
        });

        y += 5;
        doc.line(20, y, 190, y);
        y += 10;

        // ====== SUMMARY TABLE ======
        const transportCost = parseFloat(document.getElementById("transportCost").value) || 0;
        const labourTotal = labours.reduce((sum, labour) => sum + labour.total, 0);
        const finalTotal = subtotal + labourTotal + transportCost;

        doc.setFontSize(12);
        doc.text("Summary", 20, y);
        y += 8;

        doc.setFontSize(11);
        // Header row
        doc.text("Description", 20, y);
        doc.text("Amount (Rs.)", 140, y);
        y += 4;
        doc.line(20, y, 190, y);
        y += 6;

        // Subtotal row
        doc.text("Items Subtotal", 20, y);
        doc.text(subtotal.toFixed(2), 170, y, { align: "right" });
        y += 6;

        // Labour rows
        if (labours.length > 0) {
            labours.forEach((labour, idx) => {
                const label = "Labour " + (labours.length > 1 ? "#" + (idx + 1) : "");
                doc.text(label + " (" + labour.daysWorked + " days @ " + labour.costPerDay.toFixed(2) + "/day)", 20, y);
                doc.text(labour.total.toFixed(2), 170, y, { align: "right" });
                y += 6;
            });
        }

        // Transport row
        if (transportCost > 0) {
            doc.text("Transport", 20, y);
            doc.text(transportCost.toFixed(2), 170, y, { align: "right" });
            y += 6;
        }

        // Grand total row
        y += 2;
        doc.line(20, y, 190, y);
        y += 7;
        doc.setFontSize(13);
        doc.text("Grand Total", 20, y);
        doc.text("Rs. " + finalTotal.toFixed(2), 170, y, { align: "right" });

        // ====== FOOTER ======
        const today = new Date();
        const footerDate = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        const footerY = 285; // near bottom of A4 in jsPDF default units
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text("Generated on: " + footerDate, 20, footerY);
        doc.text("Eco Bhoomi Landscaping PVT LTD", 20, footerY + 6);

        // Save file
        doc.save("EcoBhoomiQuotation.pdf");
    };
}