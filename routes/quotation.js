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

router.post("/addQuotation", auth, roleMiddleware, async (req, res) => {
  try {
    let {
      productList,
      tenure,
      payment_type,
      doq,
      type,
      gst_number,
      finance_name,
      order_no,
      initial_amount_type,
    } = req.body;
    if (!payment_type || !doq) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    const quotationsCount = await Quotation.countDocuments({
      type: { $in: ["wgst", "wogst"] },
    });
    const invoice_id =
      formatUsername(req.userName) + "/00" + (parseInt(quotationsCount) + 1);
    if (!req.body.sale_id) {
      const newQuotationItem = new Quotation({
        gst_number,
        product_list: productList,
        tenure,
        payment_type,
        dos,
        type,
        invoice_id,
        finance_name,
        order_no,
        userid: req.user,
        initial_amount_type,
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

module.exports = router;
