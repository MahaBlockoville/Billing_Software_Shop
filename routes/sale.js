const router = require("express").Router();
let auth = require("../middleware/auth");
const Product = require("../models/product.model");
const InWard = require("../models/inward.model");
const roleMiddleware = require("../middleware/role");
const Sale = require("../models/sale.model");
const moment  = require('moment');
const SaleHistory = require("../models/saleHistory.model");
const Ledger = require("../models/ledger.model");
const { Types } = require("mongoose");

// @desc: add addSale by admin
function formatUsername(username) {  
  return username  
    .toUpperCase()                 // Convert to uppercase  
    .replace(/([a-z])([A-Z])/g, '$1_$2') // Insert underscore before uppercase letters  
    .replace(/_/g, '');            // Remove underscores between lowercase letters  
}  


router.post("/addSale", auth, roleMiddleware, async (req, res) => {
    try {
      let {name, phone, address, email, productList,
        tenure, payment_type, dos, type, sales_person, gst_number,
        finance_name, order_no, shipping_address, shipping_name, shipping_email, shipping_phone,  emi_card, emi_gpay, note} = req.body;
      // validation
      if (
        !name ||
        !phone ||
        !address||
        !payment_type ||
        !dos) {
        return res.status(400).json({ msg: "Please enter all the fields" });
      }
      const salesCount = await Sale.countDocuments({
        type: {$in: ['wgst', 'wogst']}
      })
      const invoice_id = formatUsername(req.userName) + '/00' + (parseInt(salesCount) + 1);
      productList.map(async (data, i) => {
        await InWard.findOneAndUpdate({_id: data.inward_id}, {is_sale: true});
      })
      if(!req.body.sale_id) {
      const newSaleItem = new Sale({
        name, phone, address, email, gst_number, product_list: productList,
        tenure, payment_type, dos, type, sales_person, invoice_id,
        finance_name, order_no, shipping_address, 
        shipping_name, shipping_email, shipping_phone, userid: req.user,  emi_card, emi_gpay
      });
      const savedSaleItem = await newSaleItem.save();
      productList.map(async (data, i) => {
        let discount_amount = parseInt(data.selling_value) - parseInt(data.discount);
        if((payment_type == 'EMI') && i == 0) {
          discount_amount = parseInt(discount_amount) - (parseInt(tenure) + parseInt(emi_card) + parseInt(emi_gpay));
        }else if((payment_type == 'Credit') && i == 0) {
          discount_amount = parseInt(discount_amount) - (parseInt(tenure) + parseInt(emi_card) + parseInt(emi_gpay));
        }
        let credit_amount = 0;
        let debit_amount = 0;
        if(payment_type == 'Cash' || payment_type == 'Other') {
          credit_amount = discount_amount
        }else {
          if((payment_type == 'Credit') && i == 0) {
            credit_amount = i == 0 ? parseInt(data.selling_value) - discount_amount : 0;
          }else {
            credit_amount = i == 0 ? tenure : 0;
          }
          debit_amount = discount_amount;
        }
        let ledger_data = {
          saleid: savedSaleItem._id,
          dol: dos,
          label: data.selectionOption.label,
          branch: data.branch,
          payment_type: payment_type,
          is_settled: (payment_type == 'Cash' || payment_type == 'Other') ? true : false,
          credit_amount: credit_amount,
          debit_amount: debit_amount,
          userid: req.user
       };
        if(payment_type == 'Credit') {
          ledger_data.cash_type = 'Credit';
        }
        console.log("ledger_data", ledger_data);
        const ledger = new Ledger(ledger_data);
        await ledger.save();
        console.log('ledger', ledger);
      })
      res.json(savedSaleItem);
      }else {
        const newSaleHistoryItem = new SaleHistory({
          sale_id: req.body.sale_id,
          name, phone, address, email, gst_number, product_list: productList,
          tenure, payment_type, dos, type, sales_person, invoice_id,
          finance_name, order_no, shipping_address, 
          shipping_name, shipping_email, shipping_phone, userid: req.userid
        });
        await newSaleHistoryItem.save();
        productList.map(async (data, i) => {
          console.log('add productList', data);
          Ledger.findOneAndUpdate({
            saleid: req.body.sale_id
          },
          {
             dol: dos,
             label: data.selectionOption.label,
             branch: data.branch,
             payment_type: payment_type,
             is_settled: payment_type == 'Cash' || payment_type == 'Other' ? true : false,
             credit_amount: payment_type == 'Cash' ? data.selling_value : tenure,
             debit_amount: payment_type == 'Cash' ? 0 : data.selling_value - tenure,
             userid: req.user
          });
        })
        Sale.findOneAndUpdate(
          { _id: req.body.sale_id },
          {
            name, phone, address, email, gst_number, product_list: productList,
            tenure, payment_type, dos,sales_person, finance_name, order_no, 
            shipping_address, shipping_name, shipping_email, shipping_phone, note,  emi_card, emi_gpay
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
  
  
  router.get('/saleProductCount/:name/:model', auth, roleMiddleware, async (req, res) => {
    try {
        let filter = {
            'product.name': req.params.name, 'product.model': req.params.model
        }
        if (Array.isArray(req.userQuery)) {
            filter.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
        }else {
            filter.userid = Types.ObjectId(req.userQuery);
        }

      const productCount = await InWard.countDocuments(filter)
  
  /*    await InWard.updateMany(
        { 'product.name': req.params.name, 'product.model': req.params.model},
        { $set: {is_sale: false} }
      );*/
  
  
      console.log('productCount', productCount)
      res.json(productCount);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  
  
  // @desc: add addSaleProcut by admin
  router.post("/addSaleProcut", auth, roleMiddleware, async (req, res) => {
    try {
      let {procutList, name, phone, address, email,
        tenure, payment_type, dos, type, sales_person, gst_number,
        finance_name, order_no, shipping_address, shipping_name, shipping_email, shipping_phone, selling_value} = req.body;
      // validation
      
      let filter = {
        type: {$in: ['wgst', 'wogst']}
      }
      if (Array.isArray(req.userQuery)) {
        filter.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
        }else {
            filter.userid = Types.ObjectId(req.userQuery);
        }
      const salesCount = await Sale.countDocuments(filter)
      const invoice_id = process.env.INVOICE_ID + '/00' + (parseInt(salesCount) + 1);       
      if(!req.body.sale_id) {
        for (const procut of procutList) {
          const inward_documents = await InWard.find({
            is_sale: false,
            'product._id': mongoose.Types.ObjectId(procut.product),
          })
          .sort({ createdAt: 1 })
          .limit(parseInt(procut.quantity));
        
          // Loop through each inward document and update gst_percentage
          for (const data of inward_documents) {
            // Add the gst_percentage to the current product
            procut.gst_percentage = data.gst_percentage;
            procut.branch = data.branch;
            procut.discount = '';
            // Update the inward document to mark it as sold
            await InWard.findOneAndUpdate({ _id: data._id }, { is_sale: true });
          }
        }
      console.log("procut_list", procutList);
      // Adjust sorting if needed
      const newSaleItem = new Sale({
        name, phone, address, email, gst_number, procut_list: procutList,
        tenure, payment_type, dos, type, sales_person, invoice_id,
        finance_name, order_no, shipping_address, 
        shipping_name, shipping_email, shipping_phone, is_product: true, selling_value, userid: req.user
      });
      const savedSaleItem = await newSaleItem.save();
      res.json(newSaleItem);
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  // @desc: get list of all emp
  router.get("/getSaleCount", auth, roleMiddleware, async (req, res) => {
    let query = {};
    if (Array.isArray(req.userQuery)) {
        query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
        query.userid = Types.ObjectId(req.userQuery);
    }
    console.log('moment', moment().format('Y-MM-DD'));
    query.type = {$in: ['wgst', 'wogst']}
    query.dos = moment().format('Y-MM-DD');
    const empList = await Sale.find(query).countDocuments();
    console.log(empList, 'countDocuments');
    res.json(empList);
  });

  
// @desc: delete a user stock
router.delete("/deleteSale/:id", async (req, res) => {
  try {
    const sale_data = await Sale.findOne({_id: req.params.id});
    if(sale_data.is_product === true) {
      sale_data.procut_list.map(async (procut) => {
        const inward_documents = await InWard.find({
          is_sale: false, 
          'product._id': mongoose.Types.ObjectId(procut.product)
        }).sort({ createdAt: 1 }).limit(parseInt(procut.quantity));
        inward_documents.map(async (data, i) => {
          await InWard.findOneAndUpdate({_id: data._id}, {is_sale: false});
        })
      })
      await Ledger.deleteMany({saleid: req.params.id});
      const deleteSale = await Sale.findByIdAndDelete(req.params.id);
      res.json(deleteSale);
    }else {
      sale_data.product_list.map(async (data, i) => {
        await InWard.findOneAndUpdate({_id: data.inward_id}, {is_sale: false});
      })  
      await Ledger.deleteMany({ saleid: req.params.id });  
      const deleteSale = await Sale.findByIdAndDelete(req.params.id);
      res.json(deleteSale);
    }

  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: get a particular inward data
router.get("/returnSale/:id/:type", async (req, res) => {
  console.log(req.params, 'req.params');
  try {
    if(req.params.type === 'wgst') {
      var type = 'wgstReturn'
    }
    if(req.params.type === 'wogst') {
      var type = 'wogstReturn'
    }
    console.log(type, 'req.params');

    const sale = await Sale.findOneAndUpdate(
      { _id: req.params.id },
      { type: type  },
    );
    console.log(sale, 'req.params');

    for (const product of sale.product_list) {
      await InWard.findOneAndUpdate(
        { _id: product.inward_id },
        { is_sale: false }
      );
    }    
    console.log(sale);
    res.json(sale);
  } catch (err) {
    res.status(500).json(err);
  }
});

router.get("/getSalesLedgerList", auth, roleMiddleware, async (req, res) => {
  try {
    const matchStage = {};

    // Filter by user(s)
    if (Array.isArray(req.userQuery)) {
      matchStage.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    } else if (req.userQuery) {
      matchStage.userid = Types.ObjectId(req.userQuery);
    }

    const { from, to, branch } = req.query;
    const dateFilterExpr = [];

    if (from) {
      dateFilterExpr.push({ $gte: [{ $toDate: "$dol" }, new Date(from)] });
    }
    if (to) {
      dateFilterExpr.push({ $lte: [{ $toDate: "$dol" }, new Date(to)] });
    }
    if (branch && branch != 'All') {
      console.log("ledgerBranch", branch);
      dateFilterExpr.push({
        $expr: {
          $regexMatch: {
            input: "$branch",
            regex: `^${branch.trim()}$`,
            options: "i"
          }
        }
      });    
    }

    const groupedResult = await Ledger.aggregate([
      { $match: matchStage },
      {
        $addFields: {
          dolDate: { $toDate: "$dol" } // convert string to date
        }
      },
      ...(dateFilterExpr.length
        ? [{ $match: { $expr: { $and: dateFilterExpr } } }]
        : []
      ),
      {
        $facet: {
          withLedgerId: [
            { $match: { ledgerid: { $exists: true, $ne: null } } },
            { $sort: { created_at: -1 } },
            {
              $group: {
                _id: "$ledgerid",
                latestEntry: { $first: "$$ROOT" }
              }
            },
            { $replaceRoot: { newRoot: "$latestEntry" } }
          ],
          withoutLedgerId: [
            { $match: { ledgerid: { $exists: false } } },
            { $sort: { created_at: -1 } }
          ]
        }
      },
      {
        $project: {
          allRecords: {
            $setUnion: ["$withLedgerId", "$withoutLedgerId"]
          }
        }
      },
      { $unwind: "$allRecords" },
      { $replaceRoot: { newRoot: "$allRecords" } },
      { $sort: { created_at: -1 } }
    ]);

    res.send({ data: groupedResult });

  } catch (err) {
    console.error("Error:", err);
    res.status(500).send({ error: "Server error" });
  }
});


// @desc: get list of all sales
router.get("/getSalesLedgerListWithPagination", auth, roleMiddleware, async (req, res) => {
  try {
    const matchStage = {};  
    if (Array.isArray(req.userQuery)) {  
      matchStage.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };  
    } else if (req.userQuery) {  
      matchStage.userid = Types.ObjectId(req.userQuery);  
    }  
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const groupedResult = await Ledger.aggregate([
      { $match: matchStage },
    
      {
        $facet: {
          withLedgerId: [
            { $match: { ledgerid: { $exists: true, $ne: null } } },
            { $sort: { created_at: -1 } },
            {
              $group: {
                _id: "$ledgerid",
                latestEntry: { $first: "$$ROOT" }
              }
            },
            { $replaceRoot: { newRoot: "$latestEntry" } }
          ],
          withoutLedgerId: [
            { $match: { ledgerid: { $exists: false } } },
            { $sort: { created_at: -1 } }
          ]
        }
      },
      {
        $project: {
          allRecords: {
            $setUnion: ["$withLedgerId", "$withoutLedgerId"]
          }
        }
      },
      { $unwind: "$allRecords" },
      { $replaceRoot: { newRoot: "$allRecords" } },
      { $sort: { created_at: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);
    
    const totalCountAgg = await Ledger.aggregate([
      { $match: matchStage },
     // { $group: { _id: "$ledgerid" } },
      { $count: "total" }
    ]);

    console.log("totalCountAgg", totalCountAgg);
    
    const totalItems = totalCountAgg[0]?.total || 0;

    res.send({
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      data: groupedResult
    });

  } catch (err) {
    console.error("Error:", err);
    res.status(500).send({ error: "Server error" });
  }
});


// @desc: get list of all sales
router.get(
  "/getSalesListWithPagination",
  auth,
  roleMiddleware,
  async (req, res) => {
    const { Types } = require("mongoose");
    const query = {};

    // Handle userQuery
    if (Array.isArray(req.userQuery)) {
      query.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    } else if (req.userQuery) {
      query.userid = Types.ObjectId(req.userQuery);
    }
    // Handle type filters
    if (req.query.type) {
      if (req.query.type === "wgst") {
        query.type = "wgst";
      } else if (req.query.type === "wogst") {
        query.type = "wogst";
      } else if (req.query.type === "return") {
        query.type = { $in: ["wgstReturn", "wogstReturn"] };
      }
    }
    // Handle branch filter
    if (req.query.branch) {
      query["product_list.branch"] = req.query.branch;
    }  

    // Pagination setup
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Execute query
    const salesList = await Sale.find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit);

    console.log("Query used:", query);
    console.log("salesList used:", salesList);

    const totalItems = await Sale.countDocuments(query);
    res.send({
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      data: salesList,
    });
  }
);



// @desc: get list of all sales
router.get("/getSalesList", auth, roleMiddleware, async (req, res) => {
    const query = {};

    // Handle userQuery
    if (Array.isArray(req.userQuery)) {
      query.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    } else if (req.userQuery) {
      query.userid = Types.ObjectId(req.userQuery);
    }
  if(req.query.type) {
    if(req.query.type === 'wgst') {
      query.type = 'wgst'
    }
    if(req.query.type === 'wogst') {
      query.type = 'wogst'
    }
    if(req.query.type === 'return') {
      query.type = {$in: ['wgstReturn', 'wogstReturn']}
    }
  }
  if(req.query.stock) {
    query.type = {$in: req.query.stock.split(",")};
  }
  if (req.query.branch) {
    query["product_list.branch"] = req.query.branch;
  }
  console.log(query);

  const salesList = await Sale.find(query)
    .sort({_id: -1});
  res.send(salesList);
});

// @desc: get list of all sales
router.get("/updateSalesList", auth, roleMiddleware, async (req, res) => {
    const query = {}
  if (Array.isArray(req.userQuery)) {
    query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
    query.userid = Types.ObjectId(req.userQuery);
    }
  const salesList = await Sale.find(query).sort({_id: -1});
  salesList.forEach( async (s) => {
    if(s.product_list.length === 0 && s.inward) {
      console.log(s);
      s.product_list = [{
        selectionOption: {
          value: s.inward.imei_number,
          label:
          s.inward.product.name +
            " - " +
            s.inward.product.model +
            " - " +
            s.inward.product.variant +
            " - " +
            s.inward.product?.color +
            "-" +
            s.inward.imei_number,
        },
        inward_id: s.inward._id,
        category: s.inward.product?.category.name,
        imei_number: s.inward.imei_number,
        branch: s.inward.branch,
        selling_value: s.inward.selling_value,
        gst_percentage: s.inward.gst_percentage,
        gst_number: s.gst_number,
      }]
      console.log(s);
    }
    s.save();
  })
  res.send(salesList);
});


// @desc: get a particular sales data
router.get("/getSaleData/:id", async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    res.json(sale);
  } catch (err) {
    res.status(500).json(err);
  }
});


// @desc: get a particular sales data
router.get("/getSaleHistoryData/:id", async (req, res) => {
    try {
        const sale = await SaleHistory.find({ sale_id: req.params.id });
      
        // Check if sale is null or undefined (it shouldn't be unless there's an error)
        if (!sale) {
          return res.json([]);
        }
      
        res.json(sale); // If found or empty array, just return it
      } catch (err) {
        console.error('Error fetching sale history:', err);
        res.status(500).json({ error: 'Server error' });
      }      
});


// @desc: search sale component
router.post("/searchSale", auth, roleMiddleware, async (req, res) => {
  let name = req.body.name;
  let dos = req.body.dos;
  let category = req.body.category;
  let type = req.body.type;
  let branch = req.body.branch;

  if (dos === "") dos = new RegExp(/.+/s);
  if(branch === "" )branch = new RegExp(/.+/s);
  let filter = {
    $and: [
    ]
  };

  if (Array.isArray(req.userQuery)) {
    filter.$and.push({userid :{ $in: req.userQuery.map((id) => Types.ObjectId(id)) }});
    }else {
    filter.$and.push({userid: Types.ObjectId(req.userQuery)});
    }
  
  if(branch && branch !== 'All' && branch !== 'Select'){
    filter.$and.push({ 'product_list': { $elemMatch: { "branch": branch } } });
  }

  if(name !== "") {
    filter.$or =  [ 
      { 'product_list': { $elemMatch: { "selectionOption.label": new RegExp(name, "i") } } },
      { name: new RegExp(name, "i") },
      { phone: new RegExp(name, "i") }
    ];
  }
  if(category && category !== 'All' && category !== 'Select'){
    filter.$and.push({ 'product_list': { $elemMatch: { "category": category } } });
  }
  if(type){
    filter.$and.push({type: type});
  }
  if (req.body.from_dos != undefined && req.body.from_dos != "" && req.body.to_dos != undefined && req.body.to_dos != "") {
    filter.$and.push({dos : { 
      $gte: moment(req.body.from_dos).format('Y-MM-DD'),
      $lte: moment(req.body.to_dos).format('YYYY-MM-DD')
    }});
  }
  if (req.body.from != undefined && req.body.from != "" && req.body.to != undefined && req.body.to != "") {
    filter.$and.push({dos : { 
      $gte: moment(req.body.from).format('Y-MM-DD'),
      $lte: moment(req.body.to).format('YYYY-MM-DD')
    }});
  }
  if (req.body.dos != undefined && req.body.dos != "") {
    filter.$and.push({dos :  moment(req.body.from).format('Y-MM-DD')});
  }
  console.log(filter);
  Sale.aggregate([
    { $match: filter },
    { $sort: { _id: -1 } },
    { $unwind: "$product_list" },
    {
      $addFields: {
        "product_list.inward_id": {
          $convert: {
            input: "$product_list.inward_id",
            to: "objectId",
            onError: null,
            onNull: null
          }
        }
      }      
    },  
    {
      $lookup: {
        from: "inwards",
        localField: "product_list.inward_id",
        foreignField: "_id",
        as: "inward_info"
      }
    },
    {
      $unwind: {
        path: "$inward_info",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $addFields: {
        "product_list.hsn": "$inward_info.hsn"
      }
    },
    {
      $group: {
        _id: "$_id",
        doc: { $first: "$$ROOT" },
        product_list: { $push: "$product_list" }
      }
    },
    {
      $addFields: {
        "doc.product_list": "$product_list"
      }
    },
    {
      $replaceRoot: {
        newRoot: "$doc"
      }
    }
  ])
  .then((emp) => {
    res.json(emp);
  })
  .catch((err) => res.status(400).json("Error: " + err));
     
});


router.get("/getSalesCreditReport", auth, roleMiddleware, async (req, res) => {
  const matchStage = {
    payment_type: 'Credit',
    //saleid: Types.ObjectId('6890574aa23a0a003cd1e90e')
  };
  if (Array.isArray(req.userQuery)) {
    matchStage.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  } else {
    matchStage.userid = Types.ObjectId(req.userQuery);
  }
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  console.log('matchStage', matchStage);
  const totalCount = await Ledger.countDocuments(matchStage);
  console.log('totalCount', totalCount);

  const salesListResult = await Ledger.aggregate([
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
    { $skip: 1 },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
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
        ],
        totalAmount: [
          {
            $group: {
              _id: null,
              total: { $sum: "$debit_amount_num" }
            }
          }
        ]
      }
    }
  ]);
  const salesList = salesListResult[0].data || [];
  console.log("salesList", salesList);
  res.send({
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    data: salesList
  });
});

router.post("/addLedgerEntry", auth, async (req, res) => {
  try {
    const { label, branch, dol, credit_amount, debit_amount, type, remark } = req.body;
    console.log("createLedger", req.body);
    let createLedger;
    if(req.body.ledgerId) {
      createLedger = await Ledger.findOneAndUpdate(
        { _id: req.body.ledgerId },        
        {
          userid: req.user,
          dol: dol,
          label: label,
          branch: branch,
          payment_type: type,
          is_settled: true,
          credit_amount: credit_amount,
          debit_amount: debit_amount,
          remark: remark
        },
      );
      createLedger.save();
    }else {
      createLedger = new Ledger(
        {
          userid: req.user,
          dol: dol,
          label: label,
          branch: branch,
          payment_type: type,
          is_settled: true,
          credit_amount: credit_amount,
          debit_amount: debit_amount,
          remark: remark
        },
      );
      createLedger.save();
    }
    console.log("createLedger", createLedger);
    if (!createLedger) {
      return res.status(404).json({ success: false, message: "Ledger not found" });
    }

    res.status(200).json({ success: true, message: "Ledger settled successfully", data: createLedger });
  } catch (error) {
    console.error("Error in updateLedger:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


router.post("/updateLedger", async (req, res) => {
  try {
    const { ledgerId, amount, date , debit_amount, cash_type} = req.body;
    console.log("updatedLedger", req.body);
    if ( !amount || !date) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    const ledger = await Ledger.findOne({ _id: ledgerId });
    ledger.is_settled = true;
    ledger.save();
    console.log("updatedLedger", ledger);
    console.log("updatedLedger", ((ledger.debit_amount - amount) == 0));

    const updatedLedger = new Ledger(
      {
        ledgerid: ledger._id,
        saleid: ledger.saleid,
        userid: ledger.userid,
        cash_type: cash_type,
        dol: date,
        label: ledger.label,
        branch: ledger.branch,
        payment_type: ledger.payment_type,
        is_settled: ((debit_amount - amount)  == 0),
        credit_amount:  amount,
        debit_amount: debit_amount - amount,
      },
    );
    updatedLedger.save();
    console.log("updatedLedger", updatedLedger);
    if (!updatedLedger) {
      return res.status(404).json({ success: false, message: "Ledger not found" });
    }

    res.status(200).json({ success: true, message: "Ledger settled successfully", data: updatedLedger });
  } catch (error) {
    console.error("Error in updateLedger:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.delete("/deleteLedger/:id", auth, async (req, res) => {
  try {
    await Ledger.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Ledger deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/getLedgerById/:ledgerId", auth, async (req, res) => {
  try {
    const ledgerId = req.params.ledgerId;

    const ledgers = await Ledger.find({ ledgerid: ledgerId }).sort({ dol: -1 });
    console.log("getLedgerById ledgers", ledgers);
    res.status(200).json({ success: true, data: ledgers });
  } catch (err) {
    console.error("Error fetching ledger by sale ID:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;