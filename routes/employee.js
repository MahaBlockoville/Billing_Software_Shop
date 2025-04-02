const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const Admin = require("../models/admin.model");
const User = require("../models/user.model");
const bcrypt = require("bcryptjs");

// @desc: get list of all emp
router.get("/getEmpList", auth, roleMiddleware ,async (req, res) => {
    console.log("req.userQuery", req.userQuery);
  const loggedInUser = await Admin.findById(req.user).populate("branches");
  if (!loggedInUser) {
    return res.status(404).json({ msg: "User not found" });
  }
  let empList;
  if (loggedInUser.role === "branch") {
    empList = await User.find({ adminid: req.user });
  } else if (loggedInUser.role === "admin") {
    const branchManagerIds = await Admin.find({
      role: "branch",
      branches: { $in: loggedInUser.branches },
    }).distinct("_id");
    empList = await User.find({
      adminid: { $in: [req.user, ...branchManagerIds] },
    });
  } else {
    return res.status(403).json({ msg: "Unauthorized role" });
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
router.post("/search", async (req, res) => {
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

  const loggedInUser = await Admin.findById(req.user).populate("branches");
  if (!loggedInUser) {
    return res.status(404).json({ msg: "User not found" });
  }
  if (loggedInUser.role === "branch") {
    user_query.adminid = req.user;
  } else if (loggedInUser.role === "admin") {
    const branchManagerIds = await Admin.find({
      role: "branch",
      branches: { $in: loggedInUser.branches },
    }).distinct("_id");
    user_query.adminid = { $in: [req.user, ...branchManagerIds] };
  } else {
    return res.status(403).json({ msg: "Unauthorized role" });
  }

  User.find(user_query)
    .then((emp) => {
      res.json(emp);
    })
    .catch((err) => res.status(400).json("Error: " + err));
});

module.exports = router;
