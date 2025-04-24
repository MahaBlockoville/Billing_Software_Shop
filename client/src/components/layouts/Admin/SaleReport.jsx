import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import { MDBDataTable } from "mdbreact";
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
      const response = await axios.get(
        process.env.REACT_APP_API_URL + "/api/admin/getSalesListReport?stock=" + stock +
        "&branch=" + adminRes.data.user.name
      );
      rawList = response.data;
    } else {
      const response = await axios.get(
        process.env.REACT_APP_API_URL + "/api/admin/getSalesListReport?stock=" + stock
      );
      rawList = response.data;
    }

    const saleList = [];
    rawList.forEach((entry) => {
      entry.product_list.forEach((product) => {
        const labelParts = product.selectionOption?.label?.split("-") || [];
        const [brand = '', model = '', variant = '', color = '', imeiLabel = ''] = labelParts;

        const purchase = parseFloat(product.purchase_value || 0);
        const selling = parseFloat(product.selling_value || 0);
        const discount = parseFloat(product.discount || 0);
        const profit = selling - discount - purchase;

        saleList.push({
          label: product.selectionOption?.label || '',
          name: brand.trim(),
          model: model.trim(),
          color: color.trim(),
          variant: variant.trim(),
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
          category: product.category || '',
          branch: product.branch || '',
          purchase_value: purchase,
          discount: discount,
          selling_value: selling,
          profit: profit,
          type: entry.type,
          doi: entry.dos,
        });
      });
    });

    this.setState({ saleList, loading: false });
  };

  onFilter = (filteredRawList) => {
    const saleList = [];
    filteredRawList.forEach((entry) => {
      entry.product_list.forEach((product) => {
        const labelParts = product.selectionOption?.label?.split("-") || [];
        const [brand = '', model = '', variant = '', color = '', imeiLabel = ''] = labelParts;

        const purchase = parseFloat(product.purchase_value || 0);
        const selling = parseFloat(product.selling_value || 0);
        const discount = parseFloat(product.discount || 0);
        const profit = selling - discount - purchase;

        saleList.push({
          label: product.selectionOption?.label || '',
          name: brand.trim(),
          model: model.trim(),
          color: color.trim(),
          variant: variant.trim(),
          imei_number: product.imei_number || '',
          gst_percentage: product.gst_percentage,
          category: product.category || '',
          branch: product.branch || '',
          purchase_value: purchase,
          discount: discount,
          selling_value: selling,
          profit: profit,
          type: entry.type,
          doi: entry.dos,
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
      "Category",
      "Purchase Value",
      "Discount",
      "Selling Value",
      "Profit",
      "Date",
      "Branch"
    ];

    const csvRows = rows.map(row => [
      row.name,
      row.variant,
      row.model,
      row.color,
      row.imei_number,
      row.category,
      row.purchase_value,
      row.discount,
      row.selling_value,
      row.profit,
      row.doi,
      row.branch
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "DetailedStockReport.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  render() {
    const data = {
      columns: [
        { label: 'Brand Details', field: 'label', width: 150 },
        { label: 'Branch', field: 'branch', width: 50 },
        { label: 'Category', field: 'category', width: 50 },
        { label: 'Discount', field: 'discount', width: 50 },
        { label: 'Selling Value', field: 'selling_value', width: 50 },
        { label: 'Purchase Value', field: 'purchase_value', width: 50 },
        { label: 'Profit', field: 'profit', width: 50 },
        { label: 'Date', field: 'doi', sort: 'dsc', width: 100 },
      ],
      rows: this.state.saleList
    };

    return (
      <Consumer>
        {(value) => {
          const token = localStorage.getItem("auth-token");
          if (!token) return <Redirect to="/login" />;
          return (
            <Spring from={{ opacity: 0 }} to={{ opacity: 1 }} config={{ duration: 300 }}>
              {(props) => (
                <div className="row m-0">
                  <div className="col-2 p-0 leftPart">
                    <AdminSidePanel />
                  </div>
                  <div className="col" style={props}>
                    <div className="row">
                      <SearchSaleReport onFilter={this.onFilter} />
                    </div>
                    <div className="mb-3">
                      <button className="btn btn-primary mr-2" onClick={this.exportToCSV}>Export Detailed Report</button>
                    </div>
                    {this.state.loading ? (
                      <h1 className="text-center">Loading...</h1>
                    ) : this.state.saleList.length ? (
                      <div className="container">
                        <div className="row" style={{ display: "flex", fontSize: '12px' }}>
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
                      <div className="container text-secondary text-center mt-2">
                        <img src={noEmp} alt="" height="200px" className="mt-5" />
                        <h1 className="mt-4">No Sale found...</h1>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Spring>
          );
        }}
      </Consumer>
    );
  }
}
