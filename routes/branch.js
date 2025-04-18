const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const Admin = require("../models/admin.model");
const Branch = require("../models/branch.model");
const InWard = require("../models/inward.model");
const Sale = require("../models/sale.model");
const Supplier = require("../models/supplier.model");
const { Types } = require("mongoose");

// @desc: get branch a user
router.get("/getBranchUser/:name", async (req, res) => {
  try {
    console.log(req.params.name);
    const existingUser = await Admin.findOne({ name: req.params.name });
    res.json(existingUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: add branch by admin
router.post("/addBranch", auth, async (req, res) => {
  try {
    let { name, address, phoneNo, dop, gst_number, prev_name, email } = req.body;

    const existingUser = await Admin.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({
        msg: "The email address is already in use by another account.",
      });
    }
    
    // validation
    if (
      !name ||
      !address ||
      !phoneNo ||
      !dop) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    if(req.body.branch_id) {
      if(prev_name !== name) {
        InWard.updateMany({branch: prev_name}, {branch: name}, function (err, result) {
          console.log(result, err);
        })
        Sale.updateMany({branch: prev_name}, {branch: name}, function (err, result) {
          console.log(result, err);
        })
      }
      Branch.findOneAndUpdate(
        { _id: req.body.branch_id },
        {
          name,
          phoneNo,
          address,
          dop,
          gst_number
        },
        { new: true },
        function (err, result) {
          if (err) {
            res.status(400).json("Error: ", err);
          } else {
            res.json(result);
          }
        }
      );
    }else {
      const newBranch = new Branch({
        name,
        phoneNo,
        address,
        dop,
        gst_number,
        adminid: req.user
      });
      const savedBranch = await newBranch.save();
      res.json(savedBranch);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: get list of all emp
router.get("/getBranchList", auth, roleMiddleware, async (req, res) => {
  let branchList;
  if (Array.isArray(req.userQuery)) {
    branchList = await Branch.find({
      adminid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) },
    });
  }else {
    branchList = await Branch.find({ adminid: Types.ObjectId(req.userQuery) });
  }
  res.send(branchList);
});

// @desc: get a particular branch data
router.get("/getBranchData/:id", async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);
    res.json(branch);
  } catch (err) {
    res.status(500).json(err);
  }
});
// @desc: get a particular branch data by name
router.get("/getBranchDataByName/:name", auth, roleMiddleware, async (req, res) => {
  try {
    let filter = {
      name: req.params.name
    };
    console.log("filter", filter);

    if (Array.isArray(req.userQuery)) {
      filter.adminid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  }else {
      filter.adminid = Types.ObjectId(req.userQuery);
  }

  console.log("filter", filter);
    const branch = await Branch.findOne(filter);
    res.json(branch);
  } catch (err) {
    res.status(500).json(err);
  }
});

// @desc: delete a user branch
router.delete("/deleteBranch/:id", async (req, res) => {
  try {
    const deleteBranch = await Branch.findByIdAndDelete(req.params.id);
    res.json(deleteBranch);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});



// @desc: search branch component
router.post("/searchBranch", auth, roleMiddleware, async (req, res) => {
    let name = req.body.name;
    let dop = req.body.dop;
    // if fields are empty, match everything
    if (name === "") name = new RegExp(/.+/s);
    if (dop === "") dop = new RegExp(/.+/s);
    let search_query = {
        name: new RegExp(name, "i"),
        dop: new RegExp(dop, "i"),
      };

    if (Array.isArray(req.userQuery)) {
    search_query.adminid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
    search_query.adminid = Types.ObjectId(req.userQuery);
    }

    Branch.find(search_query)
      .then((emp) => {
        res.json(emp);
      })
      .catch((err) => res.status(400).json("Error: " + err));
  });
  

module.exports = router;