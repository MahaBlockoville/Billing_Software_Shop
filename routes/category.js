const router = require("express").Router();
let auth = require("../middleware/auth");
let Admin = require("../models/admin.model");
const Category = require("../models/category.model");


// @desc: add category by admin
router.post("/addCategory", auth, async (req, res) => {
    try {
      console.log("req.user", req.user);
      console.log("req.body", req.body);
      let { name } = req.body;
      // validation
      if (
        !name ) {
        return res.status(400).json({ msg: "Please enter all the fields" });
      }
      if(!req.body.category_id) {
        const newCategory = new Category({
          name,
          userid: req.user
        });
        const savedCategory = await newCategory.save();
        res.json(savedCategory);
      }else {
        Category.findOneAndUpdate(
          { _id: req.body.category_id },
          {
            name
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
  
  // @desc: get a particular category data
  router.get("/getCategoryData/:id", async (req, res) => {
    try {
      const category = await Category.findById(req.params.id);
      res.json(category);
    } catch (err) {
      res.status(500).json(err);
    }
  });
  
  
  // @desc: get list of all category
  router.get("/getCategoryList", auth, async (req, res) => {
    const loggedInUser = await Admin.findById(req.user).populate("branches");
    if (!loggedInUser) {
      return res.status(404).json({ msg: "User not found" });
    }
    let categoryList;
    if (loggedInUser.role === "branch") {
      categoryList = await Category.find({ userid: req.user });
    } else if (loggedInUser.role === "admin") {
      const branchManagerIds = await Admin.find({
        role: "branch",
        branches: { $in: loggedInUser.branches },
      }).distinct("_id");
      categoryList = await Category.find({
        userid: { $in: [req.user, ...branchManagerIds] },
      });
    } else {
      return res.status(403).json({ msg: "Unauthorized role" });
    }
    res.json(categoryList);
  });

  // @desc: delete a user category
router.delete("/deleteCategory/:id", async (req, res) => {
    try {
      const deletedCategory = await Category.findByIdAndDelete(req.params.id);
      res.json(deletedCategory);
    } catch (err) {
      res.status(500).json({ err: err.message });
    }
  });

module.exports = router;