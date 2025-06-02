
const router = require("express").Router();
let auth = require("../middleware/auth");
const roleMiddleware = require("../middleware/role");
const Supplier = require("../models/supplier.model");
const { Types } = require("mongoose");
const Inward = require("../models/inward.model");
const moment  = require('moment');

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

router.get('/supplierReport', auth, roleMiddleware, async (req, res) => {
  try {
    const query = {};
    const { page = 1, limit = 10, fromDate, toDate, search = "" } = req.query;

    // user ID filter (based on roles)
    if (Array.isArray(req.userQuery)) {
      query.userid = { $in: req.userQuery.map(id => Types.ObjectId(id)) };
    } else {
      query.userid = Types.ObjectId(req.userQuery);
    }

    // date filtering
    if (fromDate || toDate) {
      query.doi = {};
      if (fromDate) query.doi.$gte = moment(req.query.fromDate).format('Y-MM-DD');
      if (toDate) query.doi.$lte = moment(req.query.toDate).format('Y-MM-DD');
    }

    // search filter
    const matchSearch = {
      $or: [
        { "product.supplier.company_name": { $regex: search, $options: "i" } },
        { "product.name": { $regex: search, $options: "i" } },
        { "product.model": { $regex: search, $options: "i" } },
        { imei_number: { $regex: search, $options: "i" } }
      ]
    };

    const matchStage = {
      $match: {
        ...query,
        ...(search && matchSearch)
      }
    };

    const groupStage = {
      $group: {
        _id: {
          doi: "$doi",
          supplier: "$product.supplier.company_name"
        },
        totalItems: { $sum: 1 },
        items: {
          $push: {
            data: "$doi",
            imei_number: "$imei_number",
            name: "$supplier.name",
            product_name: "$product.name",
            model: "$product.model",
            selling_value: "$selling_value",
            purchase_value: "$purchase_value",
            gst_percentage: "$gst_percentage",
            reference_invoice_number: "$reference_invoice_number"
          }
        }
      }
    };

    const sortStage = { $sort: { "_id.doi": -1 } };

    // Pagination (applied after grouping)
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedPipeline = [
      matchStage,
      groupStage,
      sortStage,
      { $skip: skip },
      { $limit: parseInt(limit) }
    ];

    const [data, totalCountAgg] = await Promise.all([
      Inward.aggregate(paginatedPipeline),
      Inward.aggregate([matchStage, groupStage])
    ]);

    const total = totalCountAgg.length;

    res.send({
      success: true,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data
    });

  } catch (error) {
    console.error("Supplier Report Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


router.get('/supplierReportWithoutPagination', auth, roleMiddleware, async (req, res) => {
  try {
    const query = {};
    const { fromDate, toDate, search = "" } = req.query;

    // user ID filter (based on roles)
    if (Array.isArray(req.userQuery)) {
      query.userid = { $in: req.userQuery.map(id => Types.ObjectId(id)) };
    } else {
      query.userid = Types.ObjectId(req.userQuery);
    }

    // date filtering
    if (fromDate || toDate) {
      query.doi = {};
      if (fromDate) query.doi.$gte = moment(req.query.fromDate).format('Y-MM-DD');
      if (toDate) query.doi.$lte = moment(req.query.toDate).format('Y-MM-DD');
    }

    // search filter
    const matchSearch = {
      $or: [
        { "product.supplier.company_name": { $regex: search, $options: "i" } },
        { "product.name": { $regex: search, $options: "i" } },
        { "product.model": { $regex: search, $options: "i" } },
        { imei_number: { $regex: search, $options: "i" } }
      ]
    };

    const matchStage = {
      $match: {
        ...query,
        ...(search && matchSearch)
      }
    };

    const groupStage = {
      $group: {
        _id: {
          doi: "$doi",
          supplier: "$product.supplier.company_name"
        },
        totalItems: { $sum: 1 },
        items: {
          $push: {
            data: "$doi",
            imei_number: "$imei_number",
            name: "$supplier.name",
            product_name: "$product.name",
            model: "$product.model",
            selling_value: "$selling_value",
            purchase_value: "$purchase_value",
            gst_percentage: "$gst_percentage",
            reference_invoice_number: "$reference_invoice_number"
          }
        }
      }
    };

    const sortStage = { $sort: { "_id.doi": -1 } };

    const paginatedPipeline = [
      matchStage,
      groupStage,
      sortStage,
    ];

    const [data, totalCountAgg] = await Promise.all([
      Inward.aggregate(paginatedPipeline),
      Inward.aggregate([matchStage, groupStage])
    ]);

    const total = totalCountAgg.length;

    res.send({
      success: true,
      total,
      data
    });

  } catch (error) {
    console.error("Supplier Report Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});


module.exports = router;