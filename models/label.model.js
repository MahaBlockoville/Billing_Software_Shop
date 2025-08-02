const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const LabelSchema = new Schema({
  userid: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" }, // Added reference to Admin  
  name: { type: String },  
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const Label = mongoose.model("Label", LabelSchema);

module.exports = Label;
