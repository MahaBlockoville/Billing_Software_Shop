const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const ledgerSchema = new Schema({
  saleid: { type: mongoose.Schema.Types.ObjectId, ref: "Sale" }, // Added reference to Sale  
  dol: { type: String },
  label: { type: String },
  payment_type: { type: String },
  cash_type: {type: String, default: 'Cash'},
  credit_amount: {type: String},
  debit_amount: { type: String },
  branch: { type: String }, // Added reference to Admin  
  remark: {type: String, default: 'None'},
  is_settled: { type: Boolean, default: false},
  ledgerid: { type: mongoose.Schema.Types.ObjectId, ref: "Ledger" }, // Added reference to Ledger  
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin  
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const Ledger = mongoose.model("Ledger", ledgerSchema);

module.exports = Ledger;
