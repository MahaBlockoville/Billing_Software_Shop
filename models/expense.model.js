const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const branchSchema = new Schema({
    brand: { type: String },
  expense: { type: String },
  content: { type: String },
  amount: { type: String },
  doe: { type: String },
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin  
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const Expense = mongoose.model("Expense", branchSchema);

module.exports = Expense;
