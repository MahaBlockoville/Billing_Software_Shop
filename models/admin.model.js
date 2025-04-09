const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const adminSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 5 },
  name: { type: String },
  role: { type: String },
  leaveRequests: { type: Array },
  bonusRequests: { type: Array },
  loanRequests: { type: Array },
  branches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Branch" }], // Added reference to Branch
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
