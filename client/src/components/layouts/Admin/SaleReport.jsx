import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import SearchStockReport from "./SearchStockReport";
import { MDBDataTable } from "mdbreact";
import api from "../../../api";
import SearchSaleReport from "./SearchSaleReport";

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
    const stock = ['wgst', 'wogst'];
    const response = await api.get(process.env.REACT_APP_API_URL + "/api/sale/getSalesList?stock=" + stock);
    const rawList = response.data;
  
    const saleList = [];
  
    rawList.forEach((entry) => {
      entry.product_list.forEach((product) => {
        const labelParts = product.selectionOption.label.split(" - ");
        const [brand = '', model = '', , , imeiLabel = ''] = labelParts;
  
        saleList.push({
          name: brand.trim(),
          model: model.trim(),
          color: '', // Add logic if color exists somewhere
          variant: '', // Add logic if variant exists somewhere
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
          purchase_value: '', // If available
          selling_value: product.selling_value,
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
        const labelParts = product.selectionOption.label.split(" - ");
        const [brand = '', model = '', , , imeiLabel = ''] = labelParts;
  
        saleList.push({
          name: brand.trim(),
          model: model.trim(),
          color: '', // Add logic if needed
          variant: '',
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
          purchase_value: '',
          selling_value: product.selling_value,
          type: entry.type,
          doi: entry.dos,
          branch: product.branch || '',
        });
      });
    });
  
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
          quantity: 1
        };
      } else {
        brandMap[key].quantity += 1;
      }
    });
  
    return Object.values(brandMap);
  };
  
  
  exportBrandReportToCSV = () => {
    const brandGrouped = this.groupByBrand(this.state.saleList);
  
    const csvHeaders = ["Brand Name", 'Model', "Branch", "Quantity"];
    const csvRows = brandGrouped.map(row => [
      row.brand,
      row.model,
      row.branch,
      row.quantity,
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
    const data = {
        columns: [
          {
            label: 'Brand Name',
            field: 'name',
            sort: 'asc',
            width: 150
          },
          {
            label: 'Variant',
            field: 'variant',
            sort: 'asc',
            width: 200
          },
          {
            label: 'Model',
            field: 'model',
            sort: 'asc',
            width: 100
          },
          {
            label: 'Color',
            field: 'color',
            sort: 'asc',
            width: 100
          },
          {
            label: 'IMEI/Serial Number',
            field: 'imei_number',
            sort: 'asc',
            width: 270
          },
          {
            label: 'GST',
            field: 'gst_percentage',
            sort: 'asc',
            width: 100
          },
          {
            label: 'Purchase Value',
            field: 'purchase_value',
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
            label: 'Type',
            field: 'type',
            sort: 'asc',
            width: 270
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
          let { user } = value;

          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          if (user && (user.role !== "admin"  && user.role !== 'branch'))
            return <Redirect to="/empDashBoard" />;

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
