const Admin = require("../models/admin.model");

const roleMiddleware = async (req, res, next) => {
  try {
    const loggedInUser = await Admin.findById(req.user).populate("branches");
    //console.log("loggedInUser",req.user, loggedInUser);
    if (!loggedInUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    let user_query; // Object to store query filter

    if (loggedInUser.role === "branch") {
      const adminIds = await Admin.findOne({
        role: "admin",
        branches: req.user, // this checks if the array contains the branchId
      }).distinct("_id");
      console.log("loggedInUser adminIds",adminIds);
      user_query = [req.user, adminIds[0]];
    } else if (loggedInUser.role === "admin") {
      // Find branch managers under this admin
      const branchManagerIds = await Admin.find({
        role: "branch",
        branches: { $in: loggedInUser.branches },
      }).distinct("_id");
      user_query = [req.user, ...branchManagerIds];
    } else {
      return res.status(403).json({ msg: "Unauthorized role" });
    }

    // Store the query in the request for later use
    req.userRole = loggedInUser.role;
    req.userQuery = user_query;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = roleMiddleware;
