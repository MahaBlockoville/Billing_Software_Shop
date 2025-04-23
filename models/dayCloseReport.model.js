const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const dayCloseReportSchema = new Schema({
  opening_balance: { type: String },
  closing_balance: { type: String },
  date: { type: String },
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" }, // Added reference to Admin
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const DayCloseReport = mongoose.model("DayCloseReport", dayCloseReportSchema);

module.exports = DayCloseReport;
