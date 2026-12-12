var dailySummary = {
    deposit: 0,
    customerOrder: 0,
    vendorOrder: 0,
    loanDr: 0,
    loanCr: 0,
    expense: 0,
    paymentRecv: 0,
    paymentSend: 0
};

function ResetDailySummary() {
    dailySummary.deposit = 0;
    dailySummary.customerOrder = 0;
    dailySummary.vendorOrder = 0;
    dailySummary.loanDr = 0;
    dailySummary.loanCr = 0;
    dailySummary.expense = 0;
    dailySummary.paymentRecv = 0;
    dailySummary.paymentSend = 0;
    UpdateProfitLossGrid();
}

function fmtSigned(val, isPositive) {
    var num = Math.abs(parseFloat(val) || 0).toFixed(2);
    return (isPositive ? '+ ' : '- ') + num;
}

function UpdateProfitLossGrid() {
    var tbody = $('#profitloss tbody');
    if (tbody.length === 0) return;
    tbody.empty();

    var totalPlus = dailySummary.deposit + dailySummary.customerOrder + dailySummary.loanDr + dailySummary.paymentRecv;
    var totalMinus = dailySummary.vendorOrder + dailySummary.loanCr + dailySummary.expense + dailySummary.paymentSend;
    var net = totalPlus - totalMinus;

    var plusStyle = 'color:#15803d; font-weight:bold; background:#dcfce7; text-align:center;';
    var minusStyle = 'color:#b91c1c; font-weight:bold; background:#fee2e2; text-align:center;';
    var netIsProfit = net >= 0;
    var netStyle = netIsProfit
        ? 'color:#14532d; font-weight:bold; font-size:14px; background:#86efac; text-align:center;'
        : 'color:#7f1d1d; font-weight:bold; font-size:14px; background:#fca5a5; text-align:center;';

    var row = '<tr>' +
        '<td style="' + plusStyle + '">' + fmtSigned(dailySummary.deposit, true) + '</td>' +
        '<td style="' + plusStyle + '">' + fmtSigned(dailySummary.customerOrder, true) + '</td>' +
        '<td style="' + minusStyle + '">' + fmtSigned(dailySummary.vendorOrder, false) + '</td>' +
        '<td style="' + plusStyle + '">' + fmtSigned(dailySummary.loanDr, true) + '</td>' +
        '<td style="' + minusStyle + '">' + fmtSigned(dailySummary.loanCr, false) + '</td>' +
        '<td style="' + minusStyle + '">' + fmtSigned(dailySummary.expense, false) + '</td>' +
        '<td style="' + plusStyle + '">' + fmtSigned(dailySummary.paymentRecv, true) + '</td>' +
        '<td style="' + minusStyle + '">' + fmtSigned(dailySummary.paymentSend, false) + '</td>' +
        '<td style="' + netStyle + '">' + fmtSigned(net, netIsProfit) + (netIsProfit ? ' (Profit)' : ' (Loss)') + '</td>' +
        '</tr>';

    var footerRow = '<tr class="ffooter">' +
        '<td colspan="4" style="color:#15803d; font-weight:bold;">Total Plus (+): + ' + totalPlus.toFixed(2) + '</td>' +
        '<td colspan="4" style="color:#b91c1c; font-weight:bold;">Total Minus (-): - ' + totalMinus.toFixed(2) + '</td>' +
        '<td style="' + netStyle + '">' + fmtSigned(net, netIsProfit) + '</td>' +
        '</tr>';

    tbody.append(row);
    tbody.append(footerRow);
}

$(document).ready(function () {
    UpdateProfitLossGrid();
});

function DepositGrid(loadData) {
    var tbody = $('#depositlist tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];
            var DepositType = rowData.DepositType
            var Amount = parseFloat(rowData.Amount) || 0
            try {
                var date = new Date(parseFloat(rowData.Date.match(/\d+/g)));
                var Date1 = date.getDate() + '-' + parseInt(date.getMonth() + 1) + "-" + + date.getFullYear();
            }
            catch (err) {
                Date1 = "";
            }
            var description = rowData.description


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + Date1 + '</td>' +
                '<td >' + description + '</td>' +
                '<td>' + DepositType + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=4> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=5> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.deposit = Dtotal;
    UpdateProfitLossGrid();
}

function SaleGrid(loadData) {
    var tbody = $('#customeroder tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];
            
            var Amount = parseFloat(rowData.Amount) || 0


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td >' + rowData.CustomerName + '</td>' +
                '<td>' + rowData.SaleItemName + '</td>' +
                '<td align="center">' + rowData.Price + '</td>' +
                '<td align="center">' + rowData.Wight + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=7> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=8> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.customerOrder = Dtotal;
    UpdateProfitLossGrid();
}

function PurchaseGrid(loadData) {
    var tbody = $('#vendorgrid tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];

            var Amount = parseFloat(rowData.Amount) || 0


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td >' + rowData.VendorName + '</td>' +
                '<td>' + rowData.SaleItemName + '</td>' +
                '<td align="center">' + rowData.Price + '</td>' +
                '<td align="center">' + rowData.Wight + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=7> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=8> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.vendorOrder = Dtotal;
    UpdateProfitLossGrid();
}

function ExpenseGrid(loadData) {
    var tbody = $('#expense tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];

            var Amount = parseFloat(rowData.Amount) || 0


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td >' + rowData.Expensetype + '</td>' +
                '<td>' + rowData.Description + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=5> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=6> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.expense = Dtotal;
    UpdateProfitLossGrid();
}

function CusPayment(loadData) {
    var tbody = $('#Cpayment tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];

            var Amount = parseFloat(rowData.Amount) || 0


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td>' + rowData.CustomerName + '</td>' +
                '<td >' + rowData.Payment_Type + '</td>' +
                '<td>' + rowData.Description + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=6> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=7> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.paymentRecv = Dtotal;
    UpdateProfitLossGrid();
}


function VenPayment(loadData) {
    var tbody = $('#Vpayment tbody');
    tbody.empty();
    var Dtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];

            var Amount = parseFloat(rowData.Amount) || 0


            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td>' + rowData.VendorName + '</td>' +
                '<td >' + rowData.Payment_Type + '</td>' +
                '<td>' + rowData.Description + '</td>' +
                '<td align="center">' + Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Dtotal = Dtotal + Amount;


        }
        var row = '<tr class="ffooter">' +
            '<td colspan=6> Total </td>' +
            '<td colspan=1>' + Dtotal + '</td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=7> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.paymentSend = Dtotal;
    UpdateProfitLossGrid();
}

function LoanPayment(loadData) {
    var tbody = $('#loan tbody');
    tbody.empty();
    var Drtotal = 0
    var Crtotal = 0
    if (loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];

            var drAmount = parseFloat(rowData.DR_Amount) || 0;
            var crAmount = parseFloat(rowData.CR_Amount) || 0;

            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.TrasactionID + '</td>' +
                '<td>' + rowData.Date + '</td>' +
                '<td>' + rowData.CustomerName + '</td>' +
                '<td>' + rowData.Description + '</td>' +
                '<td align="center" style="background: #00800047">' + rowData.DR_Amount + '</td>' +
                '<td align="center" style="background: #ebcaca">' + rowData.CR_Amount + '</td>' +
                '<td  align="center">' + rowData.Amount + '</td>' +
                '</tr>';
            tbody.append(row);
            Drtotal = Drtotal + drAmount;
            Crtotal = Crtotal + crAmount;
        }
        var row = '<tr class="ffooter">' +
            '<td colspan=5> Total </td>' +
            '<td colspan=1>' + Drtotal + '</td>' +
            '<td colspan=1>' + Crtotal + '</td>' +
            '<td colspan=1> </td>' +
            '</tr>';
        tbody.append(row);
    } else {
        var row = '<tr class="col">' +
            '<td colspan=8> No Data </td>' +
            '</tr>';
        tbody.append(row);
    }
    dailySummary.loanDr = Drtotal;
    dailySummary.loanCr = Crtotal;
    UpdateProfitLossGrid();
}



function DataEnteryGrid(loadData) {
    var tbody = $('#dataenterylist tbody');
    tbody.empty();
    var totalWeight = 0;
    if (loadData && loadData.length > 0) {
        for (var i = 0; i < loadData.length; i++) {
            var rowData = loadData[i];
            var weightVal = parseFloat(rowData.Weight) || 0;

            var row = '<tr class="">' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + rowData.DataEntery_ID + '</td>' +
                '<td>' + (rowData.Date || '') + '</td>' +
                '<td>' + (rowData.CustomerName || '') + '</td>' +
                '<td>' + (rowData.Type || '') + '</td>' +
                '<td align="center">' + (rowData.Rate || 0) + '</td>' +
                '<td align="center">' + weightVal.toFixed(2) + '</td>' +
                '<td>' + (rowData.Description || '') + '</td>' +
                '</tr>';
            tbody.append(row);
            totalWeight += weightVal;
        }
        var footerRow = '<tr class="ffooter">' +
            '<td colspan="6"> Total Weight (kg) </td>' +
            '<td align="center">' + totalWeight.toFixed(2) + ' kg</td>' +
            '<td></td>' +
            '</tr>';
        tbody.append(footerRow);
    } else {
        var emptyRow = '<tr class="col">' +
            '<td colspan="8"> No Data </td>' +
            '</tr>';
        tbody.append(emptyRow);
    }
}
