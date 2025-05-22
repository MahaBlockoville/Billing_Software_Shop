import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import SearchStockReport from "./SearchStockReport";
import { MDBDataTable } from "mdbreact";
import api from "../../../api";
import '../../../App.css';
import SearchSaleReport from "./SearchSaleReport";
import axios from "axios";

export default class SaleReport extends Component {
  constructor() {
    super();

    this.state = {
      saleList: [],
      type: '',
      loading: true,
    };
  }

  componentDidMount = async () => {
    const token = localStorage.getItem("auth-token");
    const adminRes = await axios.get(
      process.env.REACT_APP_API_URL + "/api/admin",
      {
        headers: { "x-auth-token": token },
      }
    );
    const stock = ['wgst', 'wogst'];
    let rawList;
    if (adminRes.data.user && adminRes.data.user.role === "branch") {
      const response = await api.get(process.env.REACT_APP_API_URL + "/api/sale/getSalesList?stock=" + stock +
        "&branch=" +
        adminRes.data.user.name
    );
      rawList = response.data;
    }else {
      const response = await api.get(process.env.REACT_APP_API_URL + "/api/sale/getSalesList?stock=" + stock);
      rawList = response.data;
    }
  
    const saleList = [];
  
    rawList.forEach((entry) => {
      entry.product_list.forEach((product) => {
        if (!product.selectionOption || !product.selectionOption.label) {
          console.warn("Missing selectionOption or label for product:", product);
          return; // Skip this product
        }    
        const labelParts = product.selectionOption.label.split("-");
        const [brand = '', model = '', variant = '' , color = '', imeiLabel = ''] = labelParts;
        const discount_amount = product.selling_value - product.discount;
        saleList.push({
          label: product.selectionOption.label,
          name: brand.trim(),
          model: model.trim(),
          color: color.trim(), // Add logic if color exists somewhere
          variant: variant.trim(), // Add logic if variant exists somewhere
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
         // discount: product.discount,
          selling_value: discount_amount,
          type: entry.type,
          doi: entry.dos,
          branch: product.branch || '',
        });
      });
    });
  
    this.setState({ saleList, loading: false });
  };
  
  onFilter = (filteredRawList) => {
    const saleList = [];
  
    filteredRawList.forEach((entry) => {
      entry.product_list.forEach((product) => {
        if (!product.selectionOption || !product.selectionOption.label) {
          console.warn("Missing selectionOption or label for product:", product);
          return; // Skip this product
        }    
        const labelParts = product.selectionOption.label.split("-");
        const [brand = '', model = '', variant = '' , color = '', imeiLabel = ''] = labelParts;
        const discount_amount = product.selling_value - product.discount;
        console.log("saleList  product.selectionOption.label",  product.selectionOption.label);
        saleList.push({
          label: product.selectionOption.label,
          name: brand.trim(),
          model: model.trim(),
          color: color.trim(), // Add logic if needed
          variant: variant.trim(),
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
         // discount: product.discount,
          selling_value: discount_amount,
          type: entry.type,
          doi: entry.dos,
          branch: product.branch || '',
        });
        console.log("saleList  product.selectionOption.label",  saleList);
      });
    });
  console.log("saleList", saleList);
    this.setState({ saleList });
  };
  
  exportToCSV = () => {
    const rows = this.state.saleList;
    const csvHeaders = [
      "Brand Name",
      "Variant",
      "Model",
      "Color",
      "IMEI/Serial Number",
    ];
  
    const csvRows = rows.map(row => [
      row.name,
      row.variant,
      row.model,
      row.color,
      row.imei_number,
    ]);
  
    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map(row => row.join(","))
    ].join("\n");
  
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "StockReport.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  groupByBrand = (list) => {
    const brandMap = {};
  
    list.forEach((item) => {
      const brandName = item.name;
      const modelName = item.model;
      const branchName = item.branch;
  
      const key = `${brandName}_${modelName}_${branchName}`;
  
      if (!brandMap[key]) {
        brandMap[key] = {
          brand: brandName,
          model: modelName,
          branch: branchName,
          quantity: 1,
          selling_value: item.selling_value || 0
        };
      } else {
        brandMap[key].quantity += 1;
        brandMap[key].selling_value += item.selling_value || 0;
      }
    });
  
    return Object.values(brandMap);
  };
  
  
  exportBrandReportToCSV = () => {
    const brandGrouped = this.groupByBrand(this.state.saleList);
  
    const csvHeaders = ["Brand Name", 'Model', "Branch", "Quantity", "Selling Value"];
    const csvRows = brandGrouped.map(row => [
      row.brand,
      row.model,
      row.branch,
      row.quantity,
      row.selling_value
    ]);
  
    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map(row => row.join(","))
    ].join("\n");
  
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "BrandWiseStockReport.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
    

  render() {
    <style>
  {`
    .text-wrap {
      white-space: normal !important;
      word-wrap: break-word;
    }
  `}
</style>

    const data = {
        columns: [
          {
            label: 'Brand Details',
            field: 'label',
            sort: 'asc',
            width: 150,
            attributes: {
              'aria-controls': 'DataTable',
              'aria-label': 'Brand Details'
            },
            // custom cell styling to enable wrap
            tdClassName: 'text-wrap',
            columnClassName: 'text-wrap'      
          },
          {
            label: 'Branch',
            field: 'branch',
            sort: 'asc',
            width: 100
          },
          {
            label: 'GST',
            field: 'gst_percentage',
            sort: 'asc',
            width: 100
          },
          {
            label: 'Selling Value',
            field: 'selling_value',
            sort: 'asc',
            width: 100
          },
          {
            label: 'Date',
            field: 'doi',
            sort: 'asc',
            width: 150
          },
        ],
        rows: this.state.saleList
      }
      
    return (
      <Consumer>
        {(value) => {
          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          return (
            <Spring
              from={{ opacity: 0 }}
              to={{ opacity: 1 }}
              config={{ duration: 300 }}
            >
              {(props) => (
                <>
                  <div className="row m-0">
                    {/* left part */}
                    <div className="col-2 p-0 leftPart">
                      <AdminSidePanel />
                    </div>

                    {/* right part */}
                    <div className="col " style={props}>
                      <div className="row">
                        <SearchSaleReport onFilter={this.onFilter} />
                      </div>
                      <div className="mb-3">
                        <button
                          className="btn btn-primary mr-2"
                          onClick={this.exportToCSV}
                        >
                          Export Imei Report
                        </button>

                        <button
                          className="btn btn-success"
                          onClick={this.exportBrandReportToCSV}
                        >
                          Export Qty Report
                        </button>
                      </div>

                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.saleList.length ? (
                        <div className="container">
                          <div
                            className="row"
                            style={{
                              display: "flex",
                            }}
                          >
                            <MDBDataTable
                            striped
                            bordered
                            small
                            hover
                            exportToCSV
                            data={data}
                            className="custom-table-style"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="container  text-secondary text-center mt-2">
                          <img
                            src={noEmp}
                            alt=""
                            height="200px"
                            className="mt-5"
                          />
                          <h1 className="mt-4">No Sale found...</h1>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </Spring>
          );
        }}
      </Consumer>
    );
  }
}
