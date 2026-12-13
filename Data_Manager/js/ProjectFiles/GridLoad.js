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
    var container = $('#profitloss');
    if (container.length === 0) return;

    var totalPlus = dailySummary.customerOrder + dailySummary.loanCr + dailySummary.paymentSend;
    var totalMinus = dailySummary.deposit + dailySummary.vendorOrder + dailySummary.loanDr + dailySummary.expense + dailySummary.paymentRecv;
    var net = totalPlus - totalMinus;

    function fmtAmt(val) {
        return Math.abs(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    var plusItems = [
        { label: 'Customer Order', val: dailySummary.customerOrder },
        { label: 'Loan CR', val: dailySummary.loanCr },
        { label: 'Payment Send', val: dailySummary.paymentSend }
    ];
    var minusItems = [
        { label: 'Daily Deposit', val: dailySummary.deposit },
        { label: 'Vendor Order', val: dailySummary.vendorOrder },
        { label: 'Loan DR', val: dailySummary.loanDr },
        { label: 'Daily Expense', val: dailySummary.expense },
        { label: 'Payment Recv', val: dailySummary.paymentRecv }
    ];

    function itemHtml(label, val, isPlus) {
        var color = isPlus ? '#15803d' : '#b91c1c';
        var sign = isPlus ? '+ ' : '- ';
        return '<div class="pl-item"><span>' + label + '</span><span class="pl-val" style="color:' + color + ';">' + sign + fmtAmt(val) + '</span></div>';
    }

    var plusHtml = '';
    plusItems.forEach(function (it) { plusHtml += itemHtml(it.label, it.val, true); });
    var minusHtml = '';
    minusItems.forEach(function (it) { minusHtml += itemHtml(it.label, it.val, false); });

    var netIsProfit = net >= 0;
    var netStyle = netIsProfit
        ? 'color:#fff; background:linear-gradient(135deg,#22c55e,#15803d);'
        : 'color:#fff; background:linear-gradient(135deg,#ef4444,#b91c1c);';

    container.html(
        '<div class="pl-grid">' +
            '<div class="pl-panel pl-plus-panel">' +
                '<div class="pl-panel-title" style="color:#15803d;">(+) Profit Side</div>' +
                plusHtml +
                '<div class="pl-total" style="color:#15803d;">Total Plus: + ' + fmtAmt(totalPlus) + '</div>' +
            '</div>' +
            '<div class="pl-panel pl-minus-panel">' +
                '<div class="pl-panel-title" style="color:#b91c1c;">(-) Loss Side</div>' +
                minusHtml +
                '<div class="pl-total" style="color:#b91c1c;">Total Minus: - ' + fmtAmt(totalMinus) + '</div>' +
            '</div>' +
        '</div>' +
        '<div class="pl-net" style="' + netStyle + '">' +
            (netIsProfit ? '+ ' : '- ') + fmtAmt(net) + ' (' + (netIsProfit ? 'Profit' : 'Loss') + ')' +
        '</div>'
    );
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
