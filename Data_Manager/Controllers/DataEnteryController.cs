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
    public class DataEnteryController : Controller
    {
        private Entities_Data db = new Entities_Data();

        //
        // GET: /DataEntery/

        public ActionResult Index(int? EmpID, string fromdate = "", string todate = "")
        {
            int id = Convert.ToInt32(Session["Org_Code"]);
            ViewBag.EmpID = new SelectList(db.tbl_Employee.Where(a => id == 1 || a.Org_Id == id).OrderBy(a => a.Name), "EmpID", "Name", EmpID);

            var query = db.tbl_DataEntery
                .Include(t => t.tbl_Employee)
                .Where(a => a.IsDelete == null || a.IsDelete == "No" || a.IsDelete == "N");

            if (id != 1)
            {
                query = query.Where(a => a.Org_Id == id);
            }

            bool isDefaultLoad = !EmpID.HasValue && string.IsNullOrWhiteSpace(fromdate) && string.IsNullOrWhiteSpace(todate);
            if (isDefaultLoad)
            {
                DateTime defaultFrom = DateTime.Now.Date.AddDays(-30);
                DateTime defaultTo = DateTime.Now.Date;
                query = query.Where(a => a.TransactionDate != null
                    && EntityFunctions.TruncateTime(a.TransactionDate) >= defaultFrom
                    && EntityFunctions.TruncateTime(a.TransactionDate) <= defaultTo);
                ViewBag.FromDate = defaultFrom.ToString("dd-MMM-yyyy");
                ViewBag.ToDate = defaultTo.ToString("dd-MMM-yyyy");
            }
            else
            {
                if (EmpID.HasValue && EmpID.Value > 0)
                {
                    query = query.Where(a => a.EmpID == EmpID.Value);
                }

                DateTime parsedFrom;
                if (!string.IsNullOrWhiteSpace(fromdate) && DateTime.TryParse(fromdate, out parsedFrom))
                {
                    DateTime fromOnly = parsedFrom.Date;
                    query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) >= fromOnly);
                }

                DateTime parsedTo;
                if (!string.IsNullOrWhiteSpace(todate) && DateTime.TryParse(todate, out parsedTo))
                {
                    DateTime toOnly = parsedTo.Date;
                    query = query.Where(a => a.TransactionDate != null && EntityFunctions.TruncateTime(a.TransactionDate) <= toOnly);
                }

                ViewBag.FromDate = fromdate;
                ViewBag.ToDate = todate;
            }

            ViewBag.SelectedEmpID = EmpID;
            return View(query.OrderByDescending(a => a.DataEntery_ID).ToList());
        }

        //
        // GET: /DataEntery/Details/5

        public ActionResult Details(int id = 0)
        {
            tbl_DataEntery tbl_dataentery = db.tbl_DataEntery
                .Include(t => t.tbl_Employee)
                .FirstOrDefault(a => a.DataEntery_ID == id);
            if (tbl_dataentery == null)
            {
                return HttpNotFound();
            }
            return View(tbl_dataentery);
        }

        //
        // GET: /DataEntery/Create

        public ActionResult Create()
        {
            int id = Convert.ToInt32(Session["Org_Code"]);
            ViewBag.EmpID = new SelectList(db.tbl_Employee.Where(a => id == 1 || a.Org_Id == id).OrderBy(a => a.Name), "EmpID", "Name");
            return View();
        }

        //
        // POST: /DataEntery/Create

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Create(tbl_DataEntery tbl_dataentery)
        {
            int id = Convert.ToInt32(Session["Org_Code"]);
            if (ModelState.IsValid)
            {
                tbl_dataentery.Org_Id = id;
                tbl_dataentery.UserID = Session["UserID"] != null ? Convert.ToInt32(Session["UserID"]) : (int?)null;
                tbl_dataentery.IsDelete = "No";
                tbl_dataentery.CreateDate = DateTime.Now;
                tbl_dataentery.CreateBy = Session["name"] != null ? Session["name"].ToString() : "";
                if (tbl_dataentery.TransactionDate == null)
                {
                    tbl_dataentery.TransactionDate = DateTime.Now.Date;
                }

                db.tbl_DataEntery.Add(tbl_dataentery);
                db.SaveChanges();
                return RedirectToAction("Index");
            }

            ViewBag.EmpID = new SelectList(db.tbl_Employee.Where(a => id == 1 || a.Org_Id == id), "EmpID", "Name", tbl_dataentery.EmpID);
            return View(tbl_dataentery);
        }

        //
        // POST: /DataEntery/QuickCreate (Called from DailySheet Modal)

        [HttpPost]
        public JsonResult QuickCreate(int EmpID, decimal Weight, int Rate, string Type, string Description, DateTime TransactionDate)
        {
            try
            {
                var entry = new tbl_DataEntery
                {
                    EmpID = EmpID,
                    Weight = Weight,
                    Rate = Rate,
                    Type = Type,
                    Description = Description,
                    TransactionDate = TransactionDate.Date,
                    Org_Id = Convert.ToInt32(Session["Org_Code"]),
                    UserID = Session["UserID"] != null ? Convert.ToInt32(Session["UserID"]) : (int?)null,
                    IsDelete = "No",
                    CreateDate = DateTime.Now,
                    CreateBy = Session["name"] != null ? Session["name"].ToString() : ""
                };

                db.tbl_DataEntery.Add(entry);
                db.SaveChanges();
                return Json(new { success = true, id = entry.DataEntery_ID });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        //
        // GET: /DataEntery/Edit/5

        public ActionResult Edit(int id = 0)
        {
            tbl_DataEntery tbl_dataentery = db.tbl_DataEntery.Find(id);
            if (tbl_dataentery == null)
            {
                return HttpNotFound();
            }
            int orgId = Convert.ToInt32(Session["Org_Code"]);
            ViewBag.EmpID = new SelectList(db.tbl_Employee.Where(a => orgId == 1 || a.Org_Id == orgId).OrderBy(a => a.Name), "EmpID", "Name", tbl_dataentery.EmpID);
            return View(tbl_dataentery);
        }

        //
        // POST: /DataEntery/Edit/5

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult Edit(tbl_DataEntery tbl_dataentery)
        {
            int orgId = Convert.ToInt32(Session["Org_Code"]);
            if (ModelState.IsValid)
            {
                tbl_dataentery.UserID = Session["UserID"] != null ? Convert.ToInt32(Session["UserID"]) : (int?)null;
                tbl_dataentery.UpdateDate = DateTime.Now;
                tbl_dataentery.UpdateBy = Session["name"] != null ? Session["name"].ToString() : "";
                tbl_dataentery.Org_Id = orgId;
                if (string.IsNullOrEmpty(tbl_dataentery.IsDelete))
                {
                    tbl_dataentery.IsDelete = "No";
                }

                db.Entry(tbl_dataentery).State = EntityState.Modified;
                db.SaveChanges();
                return RedirectToAction("Index");
            }
            ViewBag.EmpID = new SelectList(db.tbl_Employee.Where(a => orgId == 1 || a.Org_Id == orgId), "EmpID", "Name", tbl_dataentery.EmpID);
            return View(tbl_dataentery);
        }

        //
        // GET: /DataEntery/Delete/5

        public ActionResult Delete(int id = 0)
        {
            tbl_DataEntery tbl_dataentery = db.tbl_DataEntery
                .Include(t => t.tbl_Employee)
                .FirstOrDefault(a => a.DataEntery_ID == id);
            if (tbl_dataentery == null)
            {
                return HttpNotFound();
            }
            return View(tbl_dataentery);
        }

        //
        // POST: /DataEntery/Delete/5

        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteConfirmed(int id)
        {
            tbl_DataEntery tbl_dataentery = db.tbl_DataEntery.Find(id);
            if (tbl_dataentery != null)
            {
                db.tbl_DataEntery.Remove(tbl_dataentery);
                db.SaveChanges();
            }
            return RedirectToAction("Index");
        }

        protected override void Dispose(bool disposing)
        {
            db.Dispose();
            base.Dispose(disposing);
        }
    }
}
