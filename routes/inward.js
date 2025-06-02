
const router = require("express").Router();
let auth = require("../middleware/auth");
const Product = require("../models/product.model");
const InWard = require("../models/inward.model");
const roleMiddleware = require("../middleware/role");
const Admin = require("../models/admin.model");
const { Types } = require('mongoose');
const moment  = require('moment');

// @desc: search searchInward component
router.post("/searchInward", auth, roleMiddleware, async (req, res) => {
    let name = req.body.name;
    let doi = req.body.doi;
    let branch = req.body.branch; 
    let category = req.body.category;
    let type = req.body.type;
    let from_date = req.body.from_date;
    let to_date = req.body.to_date;
  
    if (doi === "") doi = new RegExp(/.+/s);
    if(branch === "" )branch = new RegExp(/.+/s);
    let filter = {
      $and: [
        { doi: new RegExp(doi, "i") }
      ]
    };
    
    if(branch && branch !== 'All' && branch !== 'Select'){
      filter.$and.push({branch: branch});
    }
  
    
    if (Array.isArray(req.userQuery)) {
      filter.$and.push({ userid: { $in: req.userQuery.map(id => Types.ObjectId(id)) } });
    }else {
    filter.$and.push({userid:Types.ObjectId(req.userQuery)});
    }

    if(name !== "") {
      filter.$or =  [ 
        { 'product.name': new RegExp(name, "i") }, 
        { imei_number: new RegExp(name, "i") },
        { 'product.color': new RegExp(name, "i") }, 
        { 'product.model': new RegExp(name, "i") }, 
        { 'product.variant': new RegExp(name, "i") }, 
      ];
    }
    if(category && category !== 'All' && category !== 'Select'){
      filter.$and.push({'product.category.name': category});
    }
    if(type){
      filter.$and.push({type: type});
    }
    if(req.body.stock) {
      filter.$and.push({type: {$in: req.body.stock}});
    }
    filter.$and.push({is_sale: false});
  
  
    if (req.body.from_date != undefined && req.body.from_date != "" && req.body.to_date != undefined && req.body.to_date != "") {
      filter.doi = { 
        $gte: moment(req.body.from_date).format('Y-MM-DD'),
        $lte: moment(req.body.to_date).format('YYYY-MM-DD')
      };
    }
  
    console.log(filter);
    InWard.find(filter).sort({_id: -1})
      .then((emp) => {
        res.json(emp);
      })
      .catch((err) => res.status(400).json("Error: " + err));
  });

  // @desc: get a particular inward data
  router.get("/getInWardData/:id", async (req, res) => {
    try {
      const inward = await InWard.findById(req.params.id);
      res.json(inward);
    } catch (err) {
      res.status(500).json(err);
    }
  });
  
  // @desc: get a particular inward data
  router.get("/returnStock/:id/:type", async (req, res) => {
    console.log(req.params, 'req.params');
    try {
      if(req.params.type === 'firstPurchase') {
        var type = 'purchaseReturn'
      }
      if(req.params.type === 'secondPurchase') {
        var type = 'secondReturn'
      }
      const inward = await InWard.findOneAndUpdate(
        { _id: req.params.id },
        { type: type }
      );
      res.json(inward);
    } catch (err) {
      res.status(500).json(err);
    }
  });
  

  // @desc: get list of all inward
router.get("/getInWardList", auth, roleMiddleware, async (req, res) => {
    const query = {}
    if (Array.isArray(req.userQuery)) {
    query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
    query.userid = Types.ObjectId(req.userQuery);
    }
    if(req.query.type) {
      query.type = req.query.type
    }
    if(req.query.branch) {
      query.branch = req.query.branch
    }
    
    if(req.query.stock) {
      query.type = {$in: req.query.stock.split(",")};
    }
    query.is_sale = false;
    console.log(query);
    const inwardList = await InWard.find(query)      
        .sort({_id: -1});
    res.send(inwardList);
  });
  

  
  // @desc: get list of all inward
  router.get("/getInWardListWithPagination", auth, roleMiddleware, async (req, res) => {
    const query = {}
    console.log("req.userQuery", req.userQuery);
    if (Array.isArray(req.userQuery)) {
    query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
    }else {
      query.userid = {$in: Types.ObjectId(req.userQuery)};
    }
    if(req.query.type) {
      query.type = req.query.type
    }
    if(req.query.branch) {
      query.branch = req.query.branch
    }
    
    if(req.query.stock) {
      query.type = {$in: req.query.stock.split(",")};
    }
    query.is_sale = false;
  
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
  
    console.log(query);
    const inwardList = await InWard.find(query)      
        .sort({_id: -1})
        .skip(skip)
        .limit(limit);
    const totalItems = await InWard.countDocuments(query);
    res.send({
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      data: inwardList
    });
  });
  

  
  // @desc: delete a user stock
  router.delete("/deleteStock/:id", async (req, res) => {
    try {
      const deleteStock = await InWard.findByIdAndDelete(req.params.id);
      res.json(deleteStock);
    } catch (err) {
      res.status(500).json({ err: err.message });
    }
  });
  

  router.get('/inwardCount', auth, roleMiddleware, async (req, res) => {
    try {
        let filter = {
            is_sale: false,
            type: req.query.type
          };
        
        if (Array.isArray(req.userQuery)) {
          filter.userid = { $in: req.userQuery.map(id => Types.ObjectId(id)) };
        } else {
          filter.userid = Types.ObjectId(req.userQuery);
        }          
        if (req.query.branch && req.query.branch !== 'All' && req.query.branch !== 'None') {
          filter.branch = req.query.branch;
        }
        const inward_list_data = await InWard.aggregate([
          {
            $match: filter
          },
          {
            $group: {
              _id: {
                model: '$product.model',
                name: '$product.name'
              },
              count: { $sum: 1 },
              imei_number_list: { $push: '$imei_number' }
            }
          },
          {
            $project: {
              _id: 0,
              name: '$_id.name',
              model: '$_id.model',
              count: 1,
              imei_number_list: 1
            }
          },
          {
            $sort: { name: 1 } // 1 for ascending alphabetical order
          }
        ]);
        
     // console.log('================================', inward_list_data)
      res.json(inward_list_data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  
  // @desc: add addInWard by admin
  router.post("/addInWard", auth, async (req, res) => {
    try {
      console.log("Please enter", req.body.imei_number);
  
      let {  imei_number, purchase_value, selling_value, 
        gst_percentage, branch, product, doi, type, quantity, reference_invoice_number, note } = req.body;
      // validation
      if (
        !purchase_value||
        !selling_value ||
        !branch ||
        !product ||
        !doi) {
        return res.status(400).json({ msg: "Please enter all the fields" });
      }
  
      const product_value = await Product.findOne({_id: product});
  
      if(!req.body.inward_id) {
      console.log("Please enter", imei_number);
      imei_number.length > 0 && imei_number.map(async (data) => {
        const existing = await InWard.findOne({ imei_number: data });
        console.log(existing, 'existing');
        if (existing) {
          const message = existing.product.category.name  === 'Accessories' ? 
          "The serial_number is already in use by another stock." : 
          "The imei_number is already in use by another stock.";
          return res.status(400).json({
            msg: message,
          });
        }
        const newInward = new InWard({
          imei_number: data, purchase_value, selling_value, userid: req.user,
          gst_percentage, branch, product: product_value, doi, type, is_sale: false, reference_invoice_number
        });
        const savedInWard = await newInward.save();
      })
      res.json({message: 'saved successfully'});
      /**/
  
      }else {
        const existing = await InWard.findOne({ 
          imei_number: imei_number,
          _id: {$ne: req.body.inward_id}
        });
        console.log(existing, 'existing');
        if (existing) {
          const message = existing.product.category.name  === 'Accessories' ? 
          "The serial_number is already in use by another stock." : 
          "The imei_number is already in use by another stock.";
          return res.status(400).json({
            msg: message,
          });
        }
        InWard.findOneAndUpdate(
          { _id: req.body.inward_id },
          {
            imei_number, purchase_value, selling_value, 
            gst_percentage, branch, product: product_value, doi, is_sale: false, reference_invoice_number, note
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
  

router.put('/bulk_inwards_stock_transfer', async (req, res) => {
    const { ids, branch } = req.body;
  
    try {
      await InWard.updateMany(
        { _id: { $in: ids } },
        { $set: { branch: branch } }
      );
      res.status(200).send({ message: 'Inwards updated successfully' });
    } catch (error) {
      res.status(500).send({ message: 'Error updating inwards', error });
    }
  });
  
  router.delete('/bulk_inwards_delete', async (req, res) => {
    const { ids } = req.body;
    
    try {
      await InWard.deleteMany({ _id: { $in: ids } });
      res.status(200).send({ message: 'Inwards deleted successfully' });
    } catch (error) {
      res.status(500).send({ message: 'Error deleting inwards', error });
    }
  });
  
module.exports = router;