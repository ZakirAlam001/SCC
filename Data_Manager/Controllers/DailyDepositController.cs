using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Entity;
using System.Data.Objects;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Data_Manager.Models;

namespace Data_Manager.Controllers
{
    public class DailyDepositController : Controller
    {
        private Entities_Data db = new Entities_Data();

        //
        // GET: /DailyDeposit/

        public ActionResult Index(string fromdate = "", string todate = "", string depositType = "")
        {
            int id = Convert.ToInt32(Session["Org_Code"]);
            var query = db.tbl_deposit_Amount
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N");

            if (id != 1)
            {
                query = query.Where(a => a.Org_Id == id);
            }

            bool isDefaultLoad = string.IsNullOrWhiteSpace(fromdate) && string.IsNullOrWhiteSpace(todate) && string.IsNullOrWhiteSpace(depositType);
            if (isDefaultLoad)
            {
                DateTime defaultFrom = DateTime.Now.Date.AddMonths(-6);
                DateTime defaultTo = DateTime.Now.Date;
                query = query.Where(a => a.Date != null
                    && EntityFunctions.TruncateTime(a.Date) >= defaultFrom
                    && EntityFunctions.TruncateTime(a.Date) <= defaultTo);
                ViewBag.FromDate = defaultFrom.ToString("dd-MMM-yyyy");
                ViewBag.ToDate = defaultTo.ToString("dd-MMM-yyyy");
            }
            else
            {
                DateTime parsedFrom;
                if (!string.IsNullOrWhiteSpace(fromdate) && DateTime.TryParse(fromdate, out parsedFrom))
                {
                    DateTime fromOnly = parsedFrom.Date;
                    query = query.Where(a => a.Date != null && EntityFunctions.TruncateTime(a.Date) >= fromOnly);
                }

                DateTime parsedTo;
                if (!string.IsNullOrWhiteSpace(todate) && DateTime.TryParse(todate, out parsedTo))
                {
                    DateTime toOnly = parsedTo.Date;
                    query = query.Where(a => a.Date != null && EntityFunctions.TruncateTime(a.Date) <= toOnly);
                }

                if (!string.IsNullOrWhiteSpace(depositType))
                {
                    query = query.Where(a => a.DepositType == depositType);
                }

                ViewBag.FromDate = fromdate;
                ViewBag.ToDate = todate;
            }

            var types = db.tbl_deposit_Amount
                .Where(a => a.DepositType != null && a.DepositType != "")
                .Select(a => a.DepositType)
                .Distinct()
                .OrderBy(t => t)
                .ToList();
            ViewBag.DepositTypes = new SelectList(
                types.Select(t => new { Value = t, Text = t }),
                "Value", "Text", depositType);

            return View(query.OrderByDescending(a => a.CashDepositId).ToList());
        }

        //
        // GET: /DailyDeposit/Details/5

        public ActionResult Details(long id = 0)
        {
            tbl_deposit_Amount tbl_deposit_amount = db.tbl_deposit_Amount.Find(id);
            if (tbl_deposit_amount == null)
            {
                return HttpNotFound();
            }
            return View(tbl_deposit_amount);
        }

        //
        // GET: /DailyDeposit/Create

        public ActionResult Create()
        {
            return View();
        }

        //
        // POST: /DailyDeposit/Create

        [HttpPost]
    //    [ValidateAntiForgeryToken]
        public ActionResult Create(tbl_deposit_Amount tbl_deposit_amount)
        {
   //        if (ModelState.IsValid)
            {
                db.tbl_deposit_Amount.Add(tbl_deposit_amount);
                tbl_deposit_amount.IsDelete = "No";
                tbl_deposit_amount.UserID = Convert.ToInt32(Session["UserID"]);
                tbl_deposit_amount.CreateBy = Session["name"].ToString();
                tbl_deposit_amount.CreateDate = DateTime.Now;
                tbl_deposit_amount.Org_Id = Convert.ToInt32(Session["Org_Code"]);
                db.SaveChanges();
                return RedirectToAction("Index");
            }

            return View(tbl_deposit_amount);
        }

        //
        // GET: /DailyDeposit/Edit/5

        public ActionResult Edit(long id = 0)
        {
            tbl_deposit_Amount tbl_deposit_amount = db.tbl_deposit_Amount.Find(id);
            if (tbl_deposit_amount == null)
            {
                return HttpNotFound();
            }
            return View(tbl_deposit_amount);
        }

        //
        // POST: /DailyDeposit/Edit/5

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Edit(tbl_deposit_Amount tbl_deposit_amount)
        {
            if (ModelState.IsValid)
            {
                db.Entry(tbl_deposit_amount).State = EntityState.Modified;
                db.SaveChanges();
                return RedirectToAction("Index");
            }
            return View(tbl_deposit_amount);
        }

        //
        // GET: /DailyDeposit/Delete/5

        public ActionResult Delete(long id = 0)
        {
            tbl_deposit_Amount tbl_deposit_amount = db.tbl_deposit_Amount.Find(id);
            if (tbl_deposit_amount == null)
            {
                return HttpNotFound();
            }
            return View(tbl_deposit_amount);
        }

        //
        // POST: /DailyDeposit/Delete/5

        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteConfirmed(long id)
        {
            tbl_deposit_Amount tbl_deposit_amount = db.tbl_deposit_Amount.Find(id);
            db.tbl_deposit_Amount.Remove(tbl_deposit_amount);
            db.SaveChanges();
            return RedirectToAction("Index");
        }

        protected override void Dispose(bool disposing)
        {
            db.Dispose();
            base.Dispose(disposing);
        }
    }
}