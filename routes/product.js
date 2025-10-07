
const router = require("express").Router();
let auth = require("../middleware/auth");
let Admin = require("../models/admin.model");
const Category = require("../models/category.model");
const Supplier = require("../models/supplier.model");
const Product = require("../models/product.model");
const InWard = require("../models/inward.model");
const roleMiddleware = require("../middleware/role");
const { Types } = require("mongoose");

// @desc: add product by admin
router.post("/addProduct", auth, async (req, res) => {
  try {

    let { name, variant, model, color, supplier, category, hsn, selling_value, purchase_value, incentive_value, gst_percentage } = req.body;
    // validation
    if (
      !name ||
      !variant ||
      !model ||
      !color ||
      !selling_value ||
      !purchase_value ||
      !category) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    let supplier_value = {};
    if(supplier) {
      supplier_value = await Supplier.findOne({company_name: supplier});
    }
    const category_value = await Category.findOne({name: category});
    if(!req.body.product_id) {
      const newProduct = new Product({
        name, variant, model, color, supplier: supplier_value, category: category_value, 
        hsn, selling_value, purchase_value, userid: req.user, incentive_value, gst_percentage
      });
      const savedProduct = await newProduct.save();
      res.json(savedProduct);
    }else {
      Product.findOneAndUpdate(
        { _id: req.body.product_id },
        {
          name, variant, model, color, supplier: supplier_value, category: category_value, hsn, selling_value, 
          purchase_value, incentive_value,gst_percentage
        },
        { new: true },
        async (err, result) =>{
          const inward_list_data = await InWard.find({'product._id': result._id, is_sale: false})
          inward_list_data.map((data) => {
            data.product = result;
            data.purchase_value = result.purchase_value;
            data.selling_value = result.selling_value;
            data.save();
          })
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

// @desc: get a particular product data
router.get("/getProductData/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    res.json(product);
  } catch (err) {
    res.status(500).json(err);
  }
});

// @desc: delete a product
router.delete("/deleteProduct/:id", async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    res.json(deletedProduct);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: get list of all product

router.get("/getProductList", auth, roleMiddleware, async (req, res) => {
  let search_query = {};
  if (Array.isArray(req.userQuery)) {
  search_query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  }else {
  search_query.userid = Types.ObjectId(req.userQuery);
  }
  const productList = await Product.find(search_query).sort({_id: -1});
  res.send(productList);
});



// @desc: get list of all product with pagination
router.get("/getProductListWithPagination", auth, roleMiddleware, async (req, res) => {
  let search_query = {};
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const skip = (page - 1) * limit;

  if (Array.isArray(req.userQuery)) {
    search_query.userid = { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  } else {
    search_query.userid = Types.ObjectId(req.userQuery);
  }

  const total = await Product.countDocuments(search_query);
  const productList = await Product.find(search_query)
    .sort({ _id: -1 })
    .skip(skip)
    .limit(limit);

  res.send({
    data: productList,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalItems: total,
  });
});

// @desc: search searchProduct component
router.post("/searchProduct",auth, roleMiddleware, async (req, res) => {
  let name = req.body.name;

  let filter = {
  };
  
  if (Array.isArray(req.userQuery)) {
    filter.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  }else {
    filter.userid = Types.ObjectId(req.userQuery);
  }

  if(name !== "") {
    filter.$or =  [ 
      { 'name': new RegExp(name, "i") }, 
      { 'category.name': new RegExp(name, "i") }, 
      { 'supplier.company_name': new RegExp(name, "i") }, 
      { 'supplier.contact_person': new RegExp(name, "i") }, 
      { 'color': new RegExp(name, "i") }, 
      { 'model': new RegExp(name, "i") }, 
      { 'variant': new RegExp(name, "i") }, 
    ];
  }
  console.log(filter);
  Product.find(filter).sort({_id: -1})
    .then((emp) => {
      res.json(emp);
    })
    .catch((err) => res.status(400).json("Error: " + err));
});


module.exports = router;