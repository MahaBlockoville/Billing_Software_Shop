const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const { Types } = require("mongoose");
const Quotation = require("../models/quotation.model");

function formatUsername(username) {
  return username
    .toUpperCase()
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/_/g, "");
}



// @desc: get a particular sales data
router.get("/getQuotationData/:id", async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    res.json(quotation);
  } catch (err) {
    res.status(500).json(err);
  }
});

router.post("/addQuotation", auth, roleMiddleware, async (req, res) => {
  try {
    let {
      productList,
      name,
      phone,
      doq,
      address,
      email,
      gst_number,
    } = req.body;
    if (!name || !doq) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    let userMatch = {};
    if (Array.isArray(req.userQuery)) {
      userMatch = {
        userid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) },
      };
    } else {
      userMatch = { userid: Types.ObjectId(req.userQuery) };
    }
    const quotationsCount = await Quotation.countDocuments({
      ...userMatch,
      type: { $in: ["wgst"] },
    });
    const invoice_id =
      formatUsername(req.userName) + "/00" + (parseInt(quotationsCount) + 1);
    if (!req.body.sale_id) {
      const newQuotationItem = new Quotation({
        name, phone, email,address,
        gst_number,
        product_list: productList,
        doq,
        userid: req.user,
      });
      const savedQuotationItem = await newQuotationItem.save();
      res.json(savedQuotationItem);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/getQuotationList", auth, roleMiddleware, async (req, res) => {
  try {
    let userMatch = {};
    if (Array.isArray(req.userQuery)) {
      userMatch = {
        userid: { $in: req.userQuery.map((id) => Types.ObjectId(id)) },
      };
    } else {
      userMatch = { userid: Types.ObjectId(req.userQuery) };
    }
    const quotationList = await Quotation.aggregate([
      { $match: { ...userMatch } },
      { $unwind: "$product_list" },
      {
        $project: {
          _id: 1,
          doq: 1,
          invoice_id: 1,
          finance_name: 1,
          payment_type: 1,
          tenure: 1,
          "product_list.selectionOption": 1,
          "product_list.imei_number": 1,
          "product_list.branch": 1,
          "product_list.category": 1,
          "product_list.discount": 1,
          "product_list.selling_value": 1,
          "product_list.gst_percentage": 1,
        },
      },
    ]);
    res.send({
      data: quotationList,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.delete("/deleteQuotation/:id", auth, async (req, res) => {
  try {
    await Quotation.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Quotation deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
