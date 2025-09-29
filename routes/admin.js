const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
let auth = require("../middleware/auth");
let Admin = require("../models/admin.model");
let User = require("../models/user.model");
let Salary = require("../models/salary.model");
let SalaryReceipt = require("../models/salaryReceipt.model");
const { json } = require("express");
const moment  = require('moment');
const TeamAndRole = require("../models/teams.and.roles.model");
const Loan = require("../models/loan.model");
const Branch = require("../models/branch.model");
const InWard = require("../models/inward.model");
const Sale = require("../models/sale.model");
const Category = require("../models/category.model");
const Supplier = require("../models/supplier.model");
const Product = require("../models/product.model");
const Expense = require("../models/expense.model");
const SaleHistory = require("../models/saleHistory.model");
const mongoose = require('mongoose');
const roleMiddleware = require("../middleware/role");
const Ledger = require("../models/ledger.model");
const { Types } = require("mongoose");  
const DayCloseReport = require("../models/dayCloseReport.model");

// @desc: register a user
router.post("/register", async (req, res) => {
  try {
    // check if already one admin is present or not
    /*const admin = await Admin.find({role: 'admin'}).countDocuments();

    if (admin)
      return res
        .status(400)
        .json({ msg: "There can be only one admin at max" });*/

    let { email, password, passwordCheck, name } = req.body;

    // validation
    if (!email || !password || !passwordCheck) {
      if (req.body.role === "branch") {
      await Branch.findByIdAndDelete(req.body.branchId);
      }
      return res.status(400).json({ msg: "Please enter all the fields" });
    }

    if (password.length < 6) {
      if (req.body.role === "branch") {
        await Branch.findByIdAndDelete(req.body.branchId);
        }
      return res
        .status(400)
        .json({ msg: "Password should be at least 6 characters" });
    }

    if (password !== passwordCheck) {
      if (req.body.role === "branch") {
        await Branch.findByIdAndDelete(req.body.branchId);
        }
      return res
        .status(400)
        .json({ msg: "Please enter the same password twice" });
    }

    const existingUser = await Admin.findOne({ email: email });
    if (existingUser) {
      if (req.body.role === "branch") {
        await Branch.findByIdAndDelete(req.body.branchId);
        }
      return res.status(400).json({
        msg: "The email address is already in use by another account.",
      });
    }

    if (!name) name = email;

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new Admin({
      email,
      password: passwordHash,
      name,
      role: req.body.role ? req.body.role : "admin",
      leaveRequests: [],
      bonusRequests: [],
      loanRequests: [],
    });

    const savedUser = await newUser.save();
    if (req.body.role === "branch") {
      console.log("savedUser", savedUser);

      if (!req.body.branchId) {
        return res.status(400).json({ msg: "Branch ID is required for branch managers." });
      }
      const branch = await Branch.findById(req.body.branchId);
      console.log("branch", branch);
      const user = await Admin.findById(req.body.adminId);
      console.log("after user", user);

      if (!branch) {
        return res.status(404).json({ msg: "Branch not found." });
      }
      branch.admin = user._id;
      await branch.save();
      console.log("after branch", branch);
  
      user.branches.push(savedUser._id);
      await user.save();
      console.log("savedUser last", user);
    }

    res.json(savedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: register a user
router.post("/branchUserUpdate", async (req, res) => {
  try {
    // check if already one admin is present or not
    /*const admin = await Admin.find({role: 'admin'}).countDocuments();

    if (admin)
      return res
        .status(400)
        .json({ msg: "There can be only one admin at max" });*/

    let { email, password, passwordCheck, name, branch_user_id } = req.body;

    // validation
    if (!email || !password || !passwordCheck) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ msg: "Password should be at least 6 characters" });
    }

    if (password !== passwordCheck) {
      return res
        .status(400)
        .json({ msg: "Please enter the same password twice" });
    }
    if (!name) name = email;
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);
    const existingUser = await Admin.findOne({ _id: branch_user_id });
    if(existingUser.role === 'branch') {
      existingUser.email = email;
    }
    existingUser.name = name;
    existingUser.password = passwordHash
    const savedUser = await existingUser.save();
    res.json(savedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: login a user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // validate
    if (!email || !password)
      return res.status(400).json({ msg: "Please enter all the fields" });
    
    let query =  {
      '$or': [ 
        { 'email': email }, 
        { 'name': email }
      ]
    }
    const user = await Admin.findOne(query);
    if (!user)
      return res
        .status(400)
        .json({ msg: "No account with this email has been registered" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ msg: "Invalid username or password" });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({
      token,
      user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: verify a user against token
router.post("/tokenIsValid", async (req, res) => {
  try {
    const token = req.header("x-auth-token");
    if (!token) return res.json(false);

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (!verified) return res.json(false);

    const user = await Admin.findById(verified.id);
    if (!user) return res.json(false);

    return res.json(true);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: get user details of logged in user
router.get("/", auth, async (req, res) => {
  const user = await Admin.findById(req.user);
  res.json({
    user,
  });
});

// @desc: approve/reject requests
router.put("/takeAction", async (req, res) => {
  const user = await User.findOne({ _id: req.body.userReq.empId });
  if (!user) return res.status(400).json({ msg: "user not found" });

  let isApproved = false;

  // update emp's notification list: status from PENDING --> Approved/Rejected
  let updatedNotificationList = [];
  user.notification.forEach((notification) => {
    if (notification.reqId === req.body.userReq.reqId) {
      if (req.body.userReq.approved) {
        //if approved by admin
        isApproved = true;
        notification.approved = true;
        notification.ticketClosed = true;
      } else {
        //if not approved by admin
        notification.approved = false;
        notification.ticketClosed = true;
      }
      updatedNotificationList.push(notification);
    } else {
      updatedNotificationList.push(notification);
    }
  });

  // since approved/rejected send a notification to user in ALERT's ARRAY
  let alert = user.alert;
  let newAlert = {
    reqId: req.body.userReq.reqId,
    subject:
      req.body.userReq.subject ||
      req.body.userReq.loanReason ||
      req.body.userReq.bonusReason,
    reason:
      req.body.userReq.reason ||
      req.body.userReq.loanNote ||
      req.body.userReq.bonusNote,
    createdOn: req.body.userReq.date,
    approved: req.body.userReq.approved,
  };
  alert.push(newAlert);

  User.findOneAndUpdate(
    { _id: req.body.userReq.empId },
    { notification: updatedNotificationList, alert: alert },
    { new: true },
    function (err, result) {
      if (err) res.status(400).json("Error: ", err);
    }
  );

  // remove that particular req from admins req tab
  const admin = await Admin.findById(req.body.adminId);

  if (req.body.userReq.title === "leave request") {
    // leave requests
    let updatedLeaveReq = [];

    admin.leaveRequests.forEach((request) => {
      if (request.reqId !== req.body.userReq.reqId)
        updatedLeaveReq.push(request);
    });

    Admin.findByIdAndUpdate(
      req.body.adminId,
      { leaveRequests: updatedLeaveReq },
      { new: true },
      function (err, result) {
        if (err) res.status(400).json("Error: ", err);
        else res.json(result);
      }
    );

    // if approved: update emp's SALARY MODEL : increament leaveCount by no of leaves taken
    // cal date difference
    if (isApproved) {
      const dateOne = new Date(req.body.userReq.fromDate);
      const dateTwo = new Date(req.body.userReq.toDate);
      const differenceInTime = dateTwo.getTime() - dateOne.getTime();
      const differenceInDays = differenceInTime / (1000 * 3600 * 24) + 1;

      const salDetail = await Salary.findOne({ empId: req.body.userReq.empId });
      let currentLeaves = parseInt(salDetail.totalLeaves);
      currentLeaves += differenceInDays;

      await Salary.findOneAndUpdate(
        { empId: req.body.userReq.empId },
        { totalLeaves: currentLeaves },
        { new: true }
      );
    }
  } else if (req.body.userReq.title === "bonus request") {
    // bonus requests
    let updatedBonusReq = [];

    // remove that particular req from admin's notification
    admin.bonusRequests.forEach((request) => {
      if (request.reqId !== req.body.userReq.reqId)
        updatedBonusReq.push(request);
    });

    Admin.findByIdAndUpdate(
      req.body.adminId,
      { bonusRequests: updatedBonusReq },
      { new: true },
      function (err, result) {
        if (err) res.status(400).json("Error: ", err);
        else res.json(result);
      }
    );
  } else {
    try {
      // loan requests
      // remove that particular req from admin's notification
      let updatedLoanReq = [];

      admin.loanRequests.forEach((request) => {
        if (request.reqId !== req.body.userReq.reqId)
          updatedLoanReq.push(request);
      });

      Admin.findByIdAndUpdate(
        req.body.adminId,
        { loanRequests: updatedLoanReq },
        { new: true },
        function (err, result) {
          if (err) res.status(400).json("Error: ", err);
        }
      );

      // add loan details to LOAN MODEL only if approved
      if (isApproved) {
        const newLoan = new Loan({
          reqId: req.body.userReq.reqId,
          empId: req.body.userReq.empId,
          date: req.body.userReq.date,
          empName: req.body.userReq.empName,
          gender: req.body.userReq.gender,
          empRole: req.body.userReq.empRole,
          empTeam: req.body.userReq.empTeam,
          empEmail: req.body.userReq.empEmail,
          loanNote: req.body.userReq.loanNote,
          loanReason: req.body.userReq.loanReason,
          modeOfRepayment: req.body.userReq.modeOfRepayment,
          timePeriod: req.body.userReq.timePeriod,
          amount: req.body.userReq.amount,
          loanRepaid: false,
        });

        const savedLoan = await newLoan.save();
        res.json(savedLoan);
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
});

// @desc: addExpense by admin
router.post("/addExpense", auth, async (req, res) => {
  try {
    let { brand,
      content,
      expense,
      doe,
      amount } = req.body;
    // validation
    if (
      !content ||
      !expense ||
      !doe ||
      !amount) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
      const newExpense = new Expense({
        brand,
        content,
        expense,
        doe,
        amount, 
        userid: req.user
      });
      const savedExpense = await newExpense.save();
      res.json(savedExpense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//@desc: get list of all inward
router.get("/getProfitLoss", auth, roleMiddleware, async (req, res) => {
  let dayBookData;
  console.log(req.query.from_date, moment().format('MMMM'));
  if(req.query.from_date || req.query.to_date) {
    const query = {};
    const sales_query = {};
    const expense_query = {};
    if (Array.isArray(req.userQuery)) {
      query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
      sales_query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
      expense_query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
      query.userid = Types.ObjectId(req.userQuery);
      sales_query.userid = Types.ObjectId(req.userQuery);
      expense_query.userid = Types.ObjectId(req.userQuery);
    }
    if (req.query.from_date != undefined && req.query.from_date != "") {
      expense_query.dol = { $gte: moment(req.query.from_date).format('Y-MM-DD') };

      sales_query.dos = { $gte: moment(req.query.from_date).format('Y-MM-DD') };
      sales_query.type = {$in: ['wgstReturn', 'wogstReturn']}

      query.doi = { $gte: moment(req.query.from_date).format('Y-MM-DD') };
      query.type = {$in: ['firstPurchase', 'secondPurchase']}
    }else {
      expense_query.dol = { $gte: moment().format('Y-MM-DD') };

      sales_query.dos = { $gte: moment().format('Y-MM-DD') };
      sales_query.type = {$in: ['wgstReturn', 'wogstReturn']}

      query.doi = { $gte: moment().format('Y-MM-DD') };
      query.type = {$in: ['firstPurchase', 'secondPurchase']}
    }
    if (req.query.to_date != undefined && req.query.to_date != "") {
      expense_query.dol = { $lte: moment(req.query.to_date).format('Y-MM-DD') };

      sales_query.dos = { $lte: moment(req.query.to_date).format('Y-MM-DD') };
      sales_query.type = {$in: ['wgst', 'wogst']}

      query.doi = { $lte: moment(req.query.to_date).format('Y-MM-DD') };
      query.type = {$in: ['firstPurchase', 'secondPurchase']}
    }else {
      expense_query.dol = { $lte: moment().format('Y-MM-DD') };

      sales_query.dos = { $lte: moment().format('Y-MM-DD') };
      sales_query.type = {$in: ['wgst', 'wogst']}

      query.doi = { $lte: moment().format('Y-MM-DD') };
      query.type = {$in: ['firstPurchase', 'secondPurchase']}
    }
    if (req.query.from_date != undefined && req.query.from_date != "" && req.query.to_date != undefined && req.query.to_date != "") {
      expense_query.dol = {
        $gte: moment(req.query.from_date).format('YYYY-MM-DD'),
        $lte: moment(req.query.to_date).format('YYYY-MM-DD')
      };

      sales_query.dos = { 
        $gte: moment(req.query.from_date).format('Y-MM-DD'),
        $lte: moment(req.query.to_date).format('YYYY-MM-DD')
      };
      sales_query.type = {$in: ['wgst', 'wogst']}

      query.doi = { 
        $gte: moment(req.query.from_date).format('Y-MM-DD'),
        $lte: moment(req.query.to_date).format('YYYY-MM-DD')
      };
      query.type = {$in: ['firstPurchase', 'secondPurchase']}
    }
    if(req.query.branch) {
      expense_query.dol = req.query.branch;

      sales_query.dos = req.query.branch;

      query.doi = req.query.branch;
    }
    console.log(query);
    const inwardList = await InWard.find(query).sort({ dol: -1 });  // Assuming 'dol' is the date field
    console.log(inwardList);
    
    console.log(sales_query);
    const salesList = await Sale.find(sales_query).sort({ dos: -1 });  // Assuming 'dos' is the date field
    console.log(salesList);
    
    expense_query.payment_type = { $in: ['debit', 'scheme'] };
    console.log(expense_query);
    const expenseList = await Ledger.find(expense_query).sort({ dol: -1 }); // Assuming 'dol' is the date field
    console.log(expenseList);
    
    dayBookData = inwardList.concat(salesList);
    res.send({
      dayBookData: dayBookData,
      expenseList: expenseList
    });
  }
});

// @desc: get list of all inward
router.get("/getDayBook", auth, roleMiddleware, async (req, res) => {
    const fromDate = req.query.from
    ? moment(req.query.from, "YYYY-MM-DD")
    : moment();

  const today = fromDate.format("YYYY-MM-DD");
  const yesterday = fromDate.clone().subtract(1, "days").format("YYYY-MM-DD");
  let userMatch = {};
  if(req.query.branch) {
    userMatch = {};
  }else {
    if (Array.isArray(req.userQuery)) {
      userMatch = { userid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) } };
    } else {
      userMatch = { userid: Types.ObjectId(req.userQuery) };
    }
  }
  console.log("Day before userMatch:", userMatch);

  let branchMatch = {};
  if (req.query.branch && req.query.branch !== 'All' && req.query.branch !== 'None') {
    branchMatch = { 'product_list': { $elemMatch: { "branch": req.query.branch } } };
  }

  // 🔹 Query for today's inward (expenses)
  let expenseQueryToday = {
    ...userMatch,
    dol: today,
    payment_type: { $in: ["debit"] },
  };
  if (req.query.branch && req.query.branch !== 'All' && req.query.branch !== 'None') {
    expenseQueryToday.branch = req.query.branch;
  }

  console.log("expenseQueryToday", expenseQueryToday);

  // 🔹 Get today's expenses (debit)
  const todayExpenses = await Ledger.find(expenseQueryToday);
  const totalTodayExpense = todayExpenses.reduce((sum, item) => {
    return sum + parseFloat(item?.debit_amount || 0);
  }, 0);

  const orQuery = [
    { payment_type: 'Cash' },
    {
      $and: [
        {
          $expr: {
            $gt: [
              {
                $convert: {
                  input: { $arrayElemAt: ["$product_list.selling_value", 0] },
                  to: "double",
                  onError: 0,
                  onNull: 0
                }
              },
              0
            ]
          }
        },
        {
          $or: [
            {
              $and: [
                { payment_type: 'Other' },
                {
                  $expr: {
                  $gt: [
                    {
                      $convert: {
                        input: "$finance_name",
                        to: "double",
                        onError: 0,
                        onNull: 0
                      }
                    },
                    0
                  ]
                }
              }
            ],
            },
            // 👇 New condition: if payment_type is EMI, tenure must be > 0
            {
              $and: [
                { payment_type: { $in: [ 'EMI', 'Credit'] } },
                {
                  $expr: {
                    $gt: [
                      {
                        $convert: {
                          input: "$tenure",
                          to: "int",
                          onError: 0,
                          onNull: 0
                        }
                      },
                      0
                    ]
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ];  
  const projectQuery = {
    _id: 1,
    dos: 1,
    name: 1,
    phone: 1,
    address: 1,
    sales_person: 1,
    invoice_id: 1,
    finance_name: 1,
    payment_type: 1,
    tenure: 1,
    order_no: 1,
    "product_list.selectionOption": 1,
    "product_list.imei_number": 1,
    "product_list.branch": 1,
    "product_list.category": 1,
    "product_list.discount": 1,
    "product_list.selling_value": 1,
    "product_list.gst_percentage": 1
  };

  const matchQuery = {
    ...userMatch,
    ...branchMatch,
    dos: today,
    $or: orQuery
  };
  console.log("matchQuery", matchQuery);
  // 🔹 Get today's sales
  const todaySales = await Sale.aggregate([
    {
      $match: matchQuery
    },
    {
      $addFields: {
        product_list: {
          $cond: {
            if: { $in: ["$payment_type", ["Other", "EMI", "Credit"]] },
            then: { $slice: ["$product_list", 1] }, // 0th index only
            else: "$product_list"
          }
        }
      }
    },    
    { $unwind: "$product_list" },
    {
      $project: projectQuery
    }
  ]);

  const startOfDay = moment(today, "YYYY-MM-DD").startOf('day').toDate();
  const endOfDay = moment(today, "YYYY-MM-DD").endOf('day').toDate();
  const matchStage = {
    payment_type: 'Credit',
    cash_type: 'Cash',
    is_settled: false,
    created_at: {
      $gte: startOfDay,
      $lte: endOfDay
    }  
  };
  if (Array.isArray(req.userQuery)) {
    matchStage.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  } else {
    matchStage.userid = Types.ObjectId(req.userQuery);
  }

  const todayLedgerCredits =  await Ledger.aggregate([
    { $match: matchStage },
    {
      $addFields: {        
        saleid: { $toObjectId: "$saleid" },
        debit_amount_num: { $toDouble: "$debit_amount" },
      }
    },
    {
      $match: {
        debit_amount_num: { $gt: 0 }
      }
    },
    { $sort: { created_at: -1 } },
    {
      $lookup: {
        from: 'sales',
        localField: 'saleid',
        foreignField: '_id',
        as: 'saleDetails'
      }
    },
    {
      $unwind: {
        path: '$saleDetails',
        preserveNullAndEmptyArrays: true
      }
    }
  ]);

  console.log("Ledger", todayLedgerCredits);


  const totalTodayLedger = todayLedgerCredits.reduce((sum, item) => {
    let saleAmount = parseFloat(item.credit_amount || 0);
    return sum + (saleAmount);
  }, 0);
  console.log('totalTodayLedger', totalTodayLedger);


  const totalTodaySale = todaySales.reduce((sum, item) => {
    let discount = parseFloat(item.product_list?.discount || 0);
    let saleAmount = 0;
  
    if (item.payment_type === 'EMI' || item.payment_type === 'Credit') {
      saleAmount = parseFloat(item.tenure || 0);
    } else if (item.payment_type === 'Other') {
      saleAmount =
        parseFloat(item.finance_name || 0);
    } else {
      saleAmount = parseFloat(item.product_list?.selling_value || 0) - discount;
    }
    return sum + (saleAmount);
  }, 0);
  const yesterdayDayCloseReport = await DayCloseReport.findOne({date: yesterday, userid: req.user});
  const yesterdayClosingBalance = yesterdayDayCloseReport ? yesterdayDayCloseReport.closing_balance : 0;
  const opening_balance = parseFloat(yesterdayClosingBalance).toFixed(2);
  console.log("opening_balance", opening_balance);
  console.log("totalTodaySale", totalTodaySale);
  console.log("totalTodayExpense", totalTodayExpense);
  const closing_balance = ((totalTodaySale + totalTodayLedger) - totalTodayExpense  +  parseFloat(opening_balance)
  ).toFixed(2);
  console.log("closing_balance", closing_balance);


  const todayDayCloseReport = await DayCloseReport.findOne({date: today, userid: req.user});
  if(todayDayCloseReport) {
      await DayCloseReport.findOneAndUpdate({date: today,userid: req.user}, {
            opening_balance: yesterdayClosingBalance,
            closing_balance: closing_balance + opening_balance
      });
  }else {
    await DayCloseReport.create({
      userid: req.user,
      opening_balance: yesterdayClosingBalance,
      closing_balance: closing_balance + opening_balance,
      date: today
    });
  }
    
  const inwardList = await Ledger.find(expenseQueryToday);

  const dayBookData = inwardList.concat(todaySales);

  // 🔹 Final Response
  res.send({
    opening_balance,
    closing_balance,
    data: dayBookData,
    ledgerData: todayLedgerCredits
  });
});

router.get('/incentiveReport', auth, roleMiddleware, async (req, res) => {
  try {
    const query = {};
    if (Array.isArray(req.userQuery)) {
      query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
      query.userid = Types.ObjectId(req.userQuery);
    }
    const report = await Sale.aggregate([
      { $match: query },  // Step 1: Match records
      { $unwind: "$product_list" },
      {
        $match: {
          "product_list.discount": 0, 
          "product_list.is_gift": false
        }
      },
      {
        $lookup: {
          from: "products",
          let: { rawLabel: "$product_list.selectionOption.label" },
          pipeline: [
            {
              $addFields: {
                trimmedLabel: {
                  $reduce: {
                    input: { $slice: [{ $split: ["$$rawLabel", "-"] }, 4] },
                    initialValue: "",
                    in: {
                      $cond: [
                        { $eq: ["$$value", ""] },
                        { $trim: { input: "$$this" } },
                        { $concat: ["$$value", " - ", { $trim: { input: "$$this" } }] }
                      ]
                    }
                  }
                }
              }
            },
            {
              $match: {
                $expr: {
                  $eq: [
                    {
                      $concat: [
                        { $trim: { input: "$name" } },
                        " - ",
                        { $trim: { input: "$model" } },
                        " - ",
                        { $trim: { input: "$variant" } },
                        " - ",
                        { $trim: { input: "$color" } }
                      ]
                    },
                    "$trimmedLabel"
                  ]
                }
              }
            }
          ],
          as: "product_info"
        }
      },          
      { $unwind: "$product_info" },
      {
        $project: {
          sales_person: 1,
          branch: "$product_list.branch",
          product_name: "$product_list.selectionOption.label",
          incentive_value: "$product_info.incentive_value",
          selling_value: "$product_list.selling_value",
          date: "$created_at"
        }
      }
    ]);
console.log('incentiveReport', report);
    res.json({ success: true, data: report });
  } catch (error) {
    console.error("Incentive Report Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


// @desc: delete a user account
router.delete("/deleteUser/:id", async (req, res) => {
  console.log(req.params.id, 'deletedUser');

  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
console.log(deletedUser, 'deletedUser');
    // delete corresponding SALARY DETAILS too
    const deletedSalDetails = await Salary.findOneAndDelete({
      empId: req.params.id,
    });
    // delete corresponding SALARYRECEIPT DETAILS too
    const deletedSalReceipt = await SalaryReceipt.findOneAndDelete({
      empId: req.params.id,
    });

    res.json(deletedUser);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: get a particular users data
router.get("/getUserData/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(500).json(err);
  }
});




// @desc: get a particular sales data
router.get("/getBranchData/:name", async (req, res) => {
  try {
    const sale = await Branch.findOne({name: req.params.name});
    res.json(sale);
  } catch (err) {
    res.status(500).json(err);
  }
});

// ************************** SALARY PART: START ***********************************
// @desc: get list of emp's sal receipts
router.get("/getAllEmpsSalReceipt", async (req, res) => {
  const AllEmpsSalReceipt = await SalaryReceipt.find({});
  res.send(AllEmpsSalReceipt);
});

// @desc: get particular emp's sal receipt details
router.get("/getSingleEmpSalReceipts/:id", async (req, res) => {
  try {
    const singleEmpSalReceipts = await SalaryReceipt.findOne({
      empId: req.params.id,
    });
    res.json(singleEmpSalReceipts);
  } catch (err) {
    res.status(500).json(err);
  }
});

// @desc: generate emp sal receipt for particular month
router.put("/generateSalReceipt", async (req, res) => {
  try {
    // update emp SALARY profile: clear bonus, total leaves
    await Salary.findOneAndUpdate(
      { empId: req.body.empId },
      { bonus: 0, totalLeaves: 0 }
    );

    const empReceiptDoc = await SalaryReceipt.findOne({
      empId: req.body.empId,
    });

    let monthlyReceipts = empReceiptDoc.monthlyReceipts;
    monthlyReceipts.push({
      month: req.body.month,
      year: req.body.year,
      salDetails: req.body.salDetails,
    });

    const updatedEmpReceiptDoc = await SalaryReceipt.findOneAndUpdate(
      { empId: req.body.empId },
      {
        monthlyReceipts: monthlyReceipts,
      },
      { new: true }
    );
    res.json({ updatedEmpReceiptDoc, monthlyReceipts });
  } catch (e) {
    res.status(500).json({ err: e });
  }
});

// @desc: get list of emp's salary details
router.get("/getEmpSalList", async (req, res) => {
  try {
    const empSalList = await Salary.find({});
    res.json(empSalList);
  } catch (err) {
    res.status(500).json(err);
  }
});

// @desc: get a particular users salary details
router.get("/getUserSalDetails/:id", async (req, res) => {
  try {
    const userSalDetails = await Salary.findOne({ empId: req.params.id });
    res.json(userSalDetails);
  } catch (err) {
    res.status(500).json(err);
  }
});



// @desc: update stock transfer
router.get("/getStockTransfer", auth, roleMiddleware, async (req, res) => {
  try {
    let user_query = { status: 'stockTransfer' };
    if (Array.isArray(req.userQuery)) {   
      user_query.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    } else {
      user_query.userid = Types.ObjectId(req.userQuery);
    }
    const data = await InWard.find(
      user_query
    ).sort({_id: -1});
    res.json(data);
  } catch (e) {
    res.status(500).json({ err: err.message });
  }
});


// @desc: approve stock transfer
router.post("/approveStockTransfer/:id", auth, async (req, res) => {
  try {
    const inward_id = req.params.id;
    const inward_data = await InWard.findOne({_id: inward_id});
    console.log("loggedInUser adminIds",req.user);
    console.log("inward_data", inward_data)
    const data = await InWard.findOneAndUpdate(
      { _id: inward_id },
      {
        to_branch: '',
        branch: inward_data.to_branch,
        userid: req.user,
        status: 'inward'
      }
    );
    console.log(data, 'data');
    res.json(data);
  } catch (e) {
    res.status(500).json({ err: e.message });
  }
});

// @desc: reject stock transfer
router.post("/rejectStockTransfer/:id", auth, async (req, res) => {
  try {
    const inward_id = req.params.id;
    console.log("loggedInUser adminIds",req.user);
    const inward_data = await InWard.findOne({_id: inward_id});
    const data = await InWard.findOneAndUpdate(
      { _id: inward_id },
      {
        to_branch: '',
        branch: inward_data.branch,
        userid: req.user,
        status: 'inward'
      }
    );
    console.log(data, 'data');
    res.json(data);
  } catch (e) {
    res.status(500).json({ err: e.message });
  }
});



// @desc: update stock transfer
router.post("/updateStockTransfer", async (req, res) => {
  try {
    console.log('req.body', req.body);
    const inward_id = req.body.inward_id;
    const branch = req.body.branch;
    const data = await InWard.findOneAndUpdate(
      { _id: inward_id },
      {
        to_branch: branch,
        status: 'stockTransfer'
      },
      { new: true } // Add this line
    );
    console.log(data, 'updateStockTransfer');
    res.json(data);
  } catch (e) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: update user salary details
router.put("/updateSalaryDetails/:id", async (req, res) => {
  try {
    const salDetails = req.body.salDetails;
    const salDoc = await Salary.findOneAndUpdate(
      { empId: req.params.id },
      {
        basicPay: salDetails.basicPay,
        totalLeaves: salDetails.totalLeaves,
        travelAllowance: salDetails.travelAllowance,
        medicalAllowance: salDetails.medicalAllowance,
        bonus: salDetails.bonus,
        salary: salDetails.salary,
      },
      { new: true }
    );

    // update corresponding SALARYRECEIPT MODEL's current salary:
    const salReceipt = await SalaryReceipt.findOneAndUpdate(
      { empId: req.params.id },
      {
        currentSalary: salDoc.salary,
      }
    );

    res.json(salDoc);
  } catch (e) {
    res.status(500).json({ err: err.message });
  }
});
// ************************** SALARY PART: END ***********************************

// ********************** OPTIONS PANEL APIS BEGIN *******************************
// @desc: get team list (adding a new team)
router.get("/getTeamsAndRoles", async (req, res) => {
  const teamsAndRoles = await TeamAndRole.find({});
  res.json(teamsAndRoles);
});

// @desc: add new team
router.post("/addNewTeam", async (req, res) => {
  const teamName = req.body.teamName;
  const teamObj = await TeamAndRole.find({});
  let teamList = teamObj.length > 0 ? teamObj[0].teamNames : [];

  teamList.push(teamName);
  let updatedTeamObj;
  if(teamObj.length > 0) {
    updatedTeamObj = await TeamAndRole.findOneAndUpdate(
      {},
      {
        teamNames: teamList,
      },
      { new: true }
    );
  }else {
    updatedTeamObj = await TeamAndRole.create(
      {
        teamNames: teamList,
      }
    );
  }
  res.json(updatedTeamObj);
});

// @desc: add new team
router.post("/addNewRole", async (req, res) => {
  const roleName = req.body.roleName;
  const teamObj = await TeamAndRole.find({});

  let roleList = teamObj[0].roleNames;
  roleList.push(roleName);

  const updatedTeamObj = await TeamAndRole.findOneAndUpdate(
    {},
    {
      roleNames: roleList,
    },
    { new: true }
  );

  res.json(updatedTeamObj);
});

// @desc: delete admin account
router.delete("/deleteAdminAcc/:id", async (req, res) => {
  try {
    const deletedAdminAcc = await Admin.findByIdAndDelete(req.params.id);
    res.json(deletedAdminAcc);
  } catch (e) {
    res.status(500).json(e);
  }
});
// ********************** OPTIONS PANEL APIS END *******************************

// ********************** LOAN APIS START *******************************
// @desc: get all loan docs from LOAN MODEL
router.get("/getLoanList", async (req, res) => {
  try {
    const loanList = await Loan.find({});
    res.json(loanList);
  } catch (e) {
    res.status(500).json(e);
  }
});

// @desc: mark particular loan as paid
router.put("/loanPaid", async (req, res) => {
  try {
    // update USER.notification MODEL
    const emp = await User.findById(req.body.empId);

    let notification = emp.notification;
    notification = notification.map((noti) => {
      if (noti.reqId === req.body.reqId) noti.loanRepaid = true;
      return noti;
    });

    await User.findByIdAndUpdate(req.body.empId, {
      notification,
    });

    // update LOAN MODEL
    const loan = await Loan.findByIdAndUpdate(
      req.body.loanId,
      {
        loanRepaid: true,
      },
      { new: true }
    );

    res.json(loan);
  } catch (e) {
    res.status(500).json(e);
  }
});

// ********************** LOAN APIS START *******************************
module.exports = router;
