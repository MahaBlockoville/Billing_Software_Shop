const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const quotationSchema = new Schema({
  name: {type: String },
  phone: {type: String },
  email: {type: String },
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin  
  product_list: { type: Array },
  invoice_id: { type: String },
  inward: {type: Object },
  gst_number: {type: String },
  payment_type: { type: String },
  tenure: { type: String }, // initial_amount
  initial_amount_type: {type: String}, // initial_amount_type
  doq: { type: String },
  finance_name: { type: String },
  order_no: { type: String },
  type: { type: String , default: 'wgst'},
  selling_value: { type: String},
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const Quotation = mongoose.model("Quotation", quotationSchema);

module.exports = Quotation;
