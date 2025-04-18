const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const Admin = require("../models/admin.model");
const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const { Types } = require("mongoose");

// @desc: get list of all emp
router.get("/getEmpList", auth, roleMiddleware ,async (req, res) => {
  console.log("req.userQuery", req.userQuery);
  let empList;
  if (Array.isArray(req.userQuery)) {
    empList = await User.find({
      adminid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) },
    });
  } else{
    empList = await User.find({ adminid: Types.ObjectId(req.userQuery) });
  }
  res.send(empList);
});

// @desc: get single emp's loan history
router.get("/getEmpLoanHistory/:id", async (req, res) => {
  try {
    const empLoanHistory = await Loan.find({ empId: req.params.id });
    res.json(empLoanHistory);
  } catch (e) {
    res.status(500).json(e);
  }
});

// @desc: add employee by admin
router.post("/addEmployee", auth, async (req, res) => {
  try {
    let { email, name, address, phoneNo, role, team, branch, doj, gender } =
      req.body;

    // validation
    if (
      !email ||
      !name ||
      !address ||
      !phoneNo ||
      !branch ||
      !doj ||
      gender === "Select Value"
    ) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }

    // generating password
    const password = "password";

    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({
        msg: "The email address is already in use by another account.",
      });
    }

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({
      email,
      password: passwordHash,
      name,
      gender,
      team,
      phoneNo,
      address,
      role,
      doj,
      branch,
      notification: [],
      alert: [],
      adminid: req.user,
    });

    const savedUser = await newUser.save();
    res.json(savedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: search component
router.post("/search", auth, roleMiddleware, async (req, res) => {
  let name = req.body.name;
  let role = req.body.role;
  let branch = req.body.branch;
  let email = req.body.email;
  let doj = req.body.doj;

  // if fields are empty, match everything
  if (name === "") name = new RegExp(/.+/s);
  if (role === "") role = new RegExp(/.+/s);
  if (branch === "") branch = new RegExp(/.+/s);
  if (email === "") email = new RegExp(/.+/s);
  if (doj === "") doj = new RegExp(/.+/s);

  let user_query = {
    name: new RegExp(name, "i"),
    role: new RegExp(role, "i"),
    branch: new RegExp(branch, "i"),
    email: new RegExp(email, "i"),
    doj: new RegExp(doj, "i"),
  };

  if (Array.isArray(req.userQuery)) {   
    user_query.adminid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  } else {
    user_query.adminid = Types.ObjectId(req.userQuery);
  }
  
  User.find(user_query)
    .then((emp) => {
      res.json(emp);
    })
    .catch((err) => res.status(400).json("Error: " + err));
});

module.exports = router;
