using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.Data.Objects;
using System.Linq;
using System.Web.Mvc;
using Data_Manager.Models;

namespace Data_Manager.Controllers
{
    public class DailyProfitLossController : Controller
    {
        private Entities_Data db = new Entities_Data();

        // GET: /DailyProfitLoss/
        public ActionResult Index()
        {
            ViewBag.IsAdmin = IsAdmin();
            int orgId = OrgId;
            var org = db.tbl_Orgcode.FirstOrDefault(a => a.Org_Id == orgId);
            ViewBag.OrgName = org != null && !string.IsNullOrEmpty(org.Name) ? org.Name : "Bitzenta Business";
            ViewBag.OrgPhone = org != null ? (org.Cell ?? org.Phone ?? "") : "";
            return View();
        }

        private bool IsAdmin()
        {
            var emp = Session["employee"] as tbl_User;
            if (emp != null)
                return string.Equals(emp.LoginID, "admin", StringComparison.OrdinalIgnoreCase);
            var name = Session["name"] != null ? Session["name"].ToString() : "";
            return string.Equals(name, "admin", StringComparison.OrdinalIgnoreCase);
        }

        private int OrgId
        {
            get { return Convert.ToInt32(Session["Org_Code"]); }
        }

        public JsonResult GetDates(string fromdate = "", string todate = "")
        {
            int orgId = OrgId;
            var query = db.tbl_daily_profit_loss
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => orgId == 1 || a.Org_Id == orgId);

            DateTime f, t;
            bool hasFrom = DateTime.TryParse(fromdate, out f);
            bool hasTo = DateTime.TryParse(todate, out t);
            if (!hasFrom && !hasTo)
            {
                f = DateTime.Now.Date.AddMonths(-2);
                hasFrom = true;
            }
            if (hasFrom)
                query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) >= f.Date);
            if (hasTo)
                query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) <= t.Date);

            var data = query
                .OrderByDescending(a => a.TransactionDate)
                .Select(a => new
                {
                    Id = a.daily_profit_loss_ID,
                    Date = a.TransactionDate,
                    Net = a.net_profit,
                    TotalPlus = a.total_plus,
                    TotalMinus = a.total_minus
                })
                .ToList();
            return Json(data, JsonRequestBehavior.AllowGet);
        }

        public JsonResult GetDetail(int id)
        {
            int orgId = OrgId;
            var d = db.tbl_daily_profit_loss
                .FirstOrDefault(a => a.daily_profit_loss_ID == id && (orgId == 1 || a.Org_Id == orgId));
            if (d == null) return Json(null, JsonRequestBehavior.AllowGet);
            return Json(new
            {
                Id = d.daily_profit_loss_ID,
                Date = d.TransactionDate,
                CustomerOrder = d.customer_order,
                LoanCr = d.loan_cr,
                PaymentSend = d.payment_send,
                DailyDeposit = d.daily_deposit,
                VendorOrder = d.vendor_order,
                LoanDr = d.loan_dr,
                DailyExpense = d.daily_expense,
                PaymentRecv = d.payment_recv,
                TotalPlus = d.total_plus,
                TotalMinus = d.total_minus,
                NetProfit = d.net_profit,
                CreateBy = d.CreateBy,
                CreateDate = d.CreateDate,
                UpdateBy = d.UpdateBy,
                UpdateDate = d.UpdateDate
            }, JsonRequestBehavior.AllowGet);
        }

        public JsonResult GetAllRecords(string fromdate = "", string todate = "")
        {
            int orgId = OrgId;
            var query = db.tbl_daily_profit_loss
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => orgId == 1 || a.Org_Id == orgId);

            DateTime f, t;
            bool hasFrom = DateTime.TryParse(fromdate, out f);
            bool hasTo = DateTime.TryParse(todate, out t);
            if (hasFrom)
                query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) >= f.Date);
            if (hasTo)
                query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) <= t.Date);

            var data = query.OrderByDescending(a => a.TransactionDate).ToList();
            return Json(data.Select(a => new
            {
                Id = a.daily_profit_loss_ID,
                Date = a.TransactionDate,
                CustomerOrder = a.customer_order,
                LoanCr = a.loan_cr,
                PaymentSend = a.payment_send,
                DailyDeposit = a.daily_deposit,
                VendorOrder = a.vendor_order,
                LoanDr = a.loan_dr,
                DailyExpense = a.daily_expense,
                PaymentRecv = a.payment_recv,
                TotalPlus = a.total_plus,
                TotalMinus = a.total_minus,
                NetProfit = a.net_profit,
                CreateBy = a.CreateBy,
                CreateDate = a.CreateDate,
                UpdateBy = a.UpdateBy,
                UpdateDate = a.UpdateDate
            }), JsonRequestBehavior.AllowGet);
        }

        public JsonResult GetChartData(string fromdate = "", string todate = "")
        {
            int orgId = OrgId;
            DateTime f, t;
            bool hasFrom = DateTime.TryParse(fromdate, out f);
            bool hasTo = DateTime.TryParse(todate, out t);
            if (!hasFrom) f = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1);
            if (!hasTo) t = DateTime.Now.Date;
            if (f > t) { var tmp = f; f = t; t = tmp; }

            var q = db.tbl_daily_profit_loss
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => orgId == 1 || a.Org_Id == orgId)
                .Where(a => a.TransactionDate != null
                    && EntityFunctions.TruncateTime(a.TransactionDate) >= f.Date
                    && EntityFunctions.TruncateTime(a.TransactionDate) <= t.Date);

            var rows = q.Select(a => new
            {
                Date = a.TransactionDate.Value,
                Net = a.net_profit ?? 0,
                Plus = a.total_plus ?? 0,
                Minus = a.total_minus ?? 0
            }).ToList();

            var daily = rows.GroupBy(r => r.Date.Date)
                .Select(g => new
                {
                    Date = g.Key,
                    Net = g.Sum(x => x.Net),
                    Plus = g.Sum(x => x.Plus),
                    Minus = g.Sum(x => x.Minus)
                })
                .OrderBy(x => x.Date).ToList();

            // Monthly: last 13 months up to 't'
            var mStart = new DateTime(t.Year, t.Month, 1).AddMonths(-12);
            var mRows = db.tbl_daily_profit_loss
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => orgId == 1 || a.Org_Id == orgId)
                .Where(a => a.TransactionDate != null
                    && EntityFunctions.TruncateTime(a.TransactionDate) >= mStart.Date
                    && EntityFunctions.TruncateTime(a.TransactionDate) <= t.Date)
                .Select(a => new { Date = a.TransactionDate.Value, Net = a.net_profit ?? 0 })
                .ToList();

            var monthly = mRows.GroupBy(r => new { r.Date.Year, r.Date.Month })
                .Select(g => new
                {
                    SortKey = g.Key.Year * 100 + g.Key.Month,
                    Label = new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM-yyyy"),
                    Net = g.Sum(x => x.Net)
                })
                .OrderBy(x => x.SortKey).ToList();

            return Json(new { daily = daily, monthly = monthly }, JsonRequestBehavior.AllowGet);
        }

        // Check if entry exists for a date + whether it can be edited (last 3 days or admin)
        public JsonResult CheckStatus(string date)
        {
            DateTime dt;
            if (!TryParseDate(date, out dt))
                return Json(new { exists = false, canEdit = false, isAdmin = IsAdmin() });

            int orgId = OrgId;
            var entry = db.tbl_daily_profit_loss
                .Where(a => (orgId == 1 || a.Org_Id == orgId))
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) == dt.Date)
                .FirstOrDefault();

            bool canEdit = IsAdmin() || dt.Date >= DateTime.Now.Date.AddDays(-3);
            return Json(new
            {
                exists = entry != null,
                id = entry != null ? entry.daily_profit_loss_ID : 0,
                canEdit = canEdit,
                isAdmin = IsAdmin()
            });
        }

        [HttpPost]
        public JsonResult Save(string mode, string TransactionDate,
            decimal? customerOrder, decimal? loanCr, decimal? paymentSend,
            decimal? dailyDeposit, decimal? vendorOrder, decimal? loanDr,
            decimal? dailyExpense, decimal? paymentRecv)
        {
            DateTime dt;
            if (!TryParseDate(TransactionDate, out dt))
                return Json(new { success = false, message = "Invalid date" });

            int orgId = OrgId;
            bool admin = IsAdmin();
            bool within3Days = dt.Date >= DateTime.Now.Date.AddDays(-3);

            if (!admin && !within3Days)
                return Json(new { success = false, message = "Old dates cannot be modified. Only admin can update." });

            decimal plus = (customerOrder ?? 0) + (loanCr ?? 0) + (paymentSend ?? 0);
            decimal minus = (dailyDeposit ?? 0) + (vendorOrder ?? 0) + (loanDr ?? 0) + (dailyExpense ?? 0) + (paymentRecv ?? 0);
            decimal net = plus - minus;

            var entry = db.tbl_daily_profit_loss
                .Where(a => (orgId == 1 || a.Org_Id == orgId))
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N")
                .Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) == dt.Date)
                .FirstOrDefault();

            string userName = Session["name"] != null ? Session["name"].ToString() : "";
            int userId = Session["UserID"] != null ? Convert.ToInt32(Session["UserID"]) : 0;

            if (mode == "update")
            {
                if (entry == null)
                    return Json(new { success = false, message = "No record found for this date. Use Save instead." });

                entry.customer_order = customerOrder;
                entry.loan_cr = loanCr;
                entry.payment_send = paymentSend;
                entry.daily_deposit = dailyDeposit;
                entry.vendor_order = vendorOrder;
                entry.loan_dr = loanDr;
                entry.daily_expense = dailyExpense;
                entry.payment_recv = paymentRecv;
                entry.total_plus = plus;
                entry.total_minus = minus;
                entry.net_profit = net;
                entry.UpdateDate = DateTime.Now;
                entry.UpdateBy = userName;
                db.SaveChanges();
                return Json(new { success = true, message = "Profit & Loss updated successfully.", id = entry.daily_profit_loss_ID });
            }
            else // save
            {
                if (entry != null)
                    return Json(new { success = false, message = "Record already exists for this date. Use Update instead.", id = entry.daily_profit_loss_ID });

                entry = new tbl_daily_profit_loss
                {
                    TransactionDate = dt.Date,
                    customer_order = customerOrder,
                    loan_cr = loanCr,
                    payment_send = paymentSend,
                    daily_deposit = dailyDeposit,
                    vendor_order = vendorOrder,
                    loan_dr = loanDr,
                    daily_expense = dailyExpense,
                    payment_recv = paymentRecv,
                    total_plus = plus,
                    total_minus = minus,
                    net_profit = net,
                    UserID = userId,
                    CreateBy = userName,
                    CreateDate = DateTime.Now,
                    IsDelete = "No",
                    Org_Id = orgId
                };
                db.tbl_daily_profit_loss.Add(entry);
                db.SaveChanges();
                return Json(new { success = true, message = "Profit & Loss saved successfully.", id = entry.daily_profit_loss_ID });
            }
        }

        private bool TryParseDate(string date, out DateTime result)
        {
            result = DateTime.MinValue;
            if (string.IsNullOrWhiteSpace(date)) return false;
            string[] formats = { "d-MMM-yyyy", "d-MMM-yy", "d-M-yyyy", "d-M-yy", "dd-MMM-yyyy", "yyyy-MM-dd" };
            return DateTime.TryParseExact(date.Trim(), formats,
                System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None, out result);
        }

        protected override void Dispose(bool disposing)
        {
            db.Dispose();
            base.Dispose(disposing);
        }
    }
}
