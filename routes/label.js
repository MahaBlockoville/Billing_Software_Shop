
const router = require("express").Router();
let auth = require("../middleware/auth");
const Label = require("../models/label.model");
const roleMiddleware = require("../middleware/role");
const { Types } = require("mongoose");

// @desc: add Label by admin
router.post("/addLabel", auth, async (req, res) => {
  try {

    let { name } = req.body;
    // validation
    if (!name) {
      return res.status(400).json({ msg: "Please enter all the fields" });
    }
    if(!req.body.label_id) {
      const newLabel = new Label({
        name,  userid: req.user
      });
      const savedLabel = await newLabel.save();
      res.json(savedLabel);
    }else {
      Label.findOneAndUpdate(
        { _id: req.body.label_id },
        {
          name
        },
        { new: true },
        async (err, result) =>{  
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

// @desc: get a particular Label data
router.get("/getLabelData/:id", async (req, res) => {
  try {
    const Label = await Label.findById(req.params.id);
    res.json(Label);
  } catch (err) {
    res.status(500).json(err);
  }
});

// @desc: delete a Label
router.delete("/deleteLabel/:id", async (req, res) => {
  try {
    const deletedLabel = await Label.findByIdAndDelete(req.params.id);
    res.json(deletedLabel);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// @desc: get list of all Label

router.get("/getLabelList", auth, roleMiddleware, async (req, res) => {
  let search_query = {};
  if (Array.isArray(req.userQuery)) {
  search_query.userid =  { $in: req.userQuery.map((id) => Types.ObjectId(id)) };
  }else {
  search_query.userid = Types.ObjectId(req.userQuery);
  }
  const LabelList = await Label.find(search_query).sort({_id: -1});
  res.send(LabelList);
});

// @desc: search searchLabel component
router.post("/searchLabel",auth, roleMiddleware, async (req, res) => {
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
    ];
  }
  console.log(filter);
  Label.find(filter).sort({_id: -1})
    .then((emp) => {
      res.json(emp);
    })
    .catch((err) => res.status(400).json("Error: " + err));
});


module.exports = router;