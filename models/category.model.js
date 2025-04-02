const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const categorySchema = new Schema({
  name: { type: String },
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin
});

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
