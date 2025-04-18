
const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const Supplier = require("../models/supplier.model");
const { Types } = require("mongoose");

// @desc: add supplier by admin
router.post("/addSupplier", auth, async (req, res) => {
  try {

    let {  company_name, contact_person, contact_number, gst_number, address } = req.body;
    // validation
    if (
      !company_name ||
      !contact_person ||
      !contact_number ||
      !gst_number ||
      !address) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    if(!req.body.supplier_id) {
      const newSupplier = new Supplier({
         company_name, contact_person, contact_number, gst_number, address, userid: req.user
      });
      const savedSupplier = await newSupplier.save();
      res.json(savedSupplier);
    }else {
      Supplier.findOneAndUpdate(
        { _id: req.body.supplier_id },
        {
           company_name, contact_person, contact_number, gst_number, address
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
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @desc: get a particular supplier data
router.get("/getSupplierData/:id", async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    res.json(supplier);
  } catch (err) {
    res.status(500).json(err);
  }
});


// @desc: get list of all supplier
router.get("/getSupplierList",auth, roleMiddleware, async (req, res) => {
  let supplierList;
  if (Array.isArray(req.userQuery)) {
    supplierList = await Supplier.find({
      userid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) },
    });
  }else {
    supplierList = await Supplier.find({ userid: Types.ObjectId(req.userQuery) });
  }
  res.send(supplierList);
});


// @desc: delete a supplier
router.delete("/deleteSupplier/:id", async (req, res) => {
  try {
    const deletedSupplier = await Supplier.findByIdAndDelete(req.params.id);
    res.json(deletedSupplier);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});
module.exports = router;