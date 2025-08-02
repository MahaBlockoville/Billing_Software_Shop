const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config();

const app = express();
app.use(express.static("public"));
app.use(cors());
app.use(express.json());

// extra start
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});
// extra end

const url = process.env.ATLAS_URI;

const connectionParams={
    useNewUrlParser: true,
    useCreateIndex: true,
    useUnifiedTopology: true,
    useFindAndModify: false
}
mongoose.connect(url,connectionParams)
  .then( () => {
      console.log('Connected to the database ')
  })
  .catch( (err) => {
      console.error(`Error connecting to the database. n${err}`);
  })


const usersRouter = require("./routes/users");
const adminRouter = require("./routes/admin");
const emailRouter = require("./routes/email");
const categoryRouter = require("./routes/category");
const employeeRouter = require("./routes/employee");
const supplierRouter = require("./routes/supplier");
const branchRouter = require("./routes/branch");
const productRouter = require("./routes/product");
const inwardRouter = require("./routes/inward");
const saleRouter = require("./routes/sale");
const quotationRouter = require("./routes/quotation");
const labelRouter = require("./routes/label");


app.use("/api/quotation", quotationRouter);
app.use("/api/sale", saleRouter);
app.use("/api/inward", inwardRouter);
app.use("/api/product", productRouter);
app.use("/api/branch", branchRouter);
app.use("/api/supplier", supplierRouter);
app.use("/api/users", usersRouter);
app.use("/api/category", categoryRouter);
app.use("/api/label", labelRouter);
app.use("/api/employee", employeeRouter);
app.use("/api/admin", adminRouter);
app.use("/api/email", emailRouter.router);

// serve static assets
if (process.env.NODE_ENV === "production") {
  app.use(express.static("client/build"));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "client", "build", "index.html"));
  });
}
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
