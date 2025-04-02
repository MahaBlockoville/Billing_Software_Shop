const mongoose = require("mongoose");
const xlsx = require("xlsx");
require("dotenv").config();

// MongoDB Connection
async function connectToDB() {
  try {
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
    });
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
}

// Define Mongoose Schema and Model
const ItemSchema = new mongoose.Schema({
  name: String, // Replace this with your database fields
});
const ItemModel = mongoose.model("InWard", ItemSchema);

// Function to Read Excel and Delete Records
async function readExcelAndDelete() {
  try {
    // 1. Load Excel File
    const workbook = xlsx.readFile("excel.xlsx"); // Path to your Excel file
    const sheetName = workbook.SheetNames[0]; // First sheet
    const worksheet = workbook.Sheets[sheetName];

    // 2. Parse Excel Data
    const excelData = xlsx.utils.sheet_to_json(worksheet);
    console.log("Excel Data:", excelData);

    // Assuming the column is named "name" in Excel
    const namesToDelete = excelData.map((row) => row.IMEINumber).filter(Boolean); // Extract column data

    console.log("Names to delete:", namesToDelete);

    // 3. Delete Records from MongoDB
    for (const name of namesToDelete) {
      const result = await ItemModel.deleteMany({ imei_number: name });
      console.log(`Deleted records with name "${name}":`, result.deletedCount);
    }

    console.log("Deletion process completed.");
  } catch (error) {
    console.error("Error during process:", error);
  } finally {
    mongoose.connection.close();
  }
}

// Main Function
async function main() {
  await connectToDB();
  await readExcelAndDelete();
}

main();
