const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const branchSchema = new Schema({
  name: { type: String },
  address: { type: String },
  phoneNo: { type: String },
  gst_number: { type: String },
  dop: { type: String },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin
});

const Branch = mongoose.model("Branch", branchSchema);

module.exports = Branch;
