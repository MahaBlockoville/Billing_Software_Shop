import React, { Component } from "react";
import AdminSidePanel from "../AdminSidePanel";
import "../../../../assets/payroll/payroll.css";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../../context";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../../assets/images/noEmp.png";
import { createHashHistory } from "history";
import moment from "moment";
import api from "../../../../api";
export const history = createHashHistory();

export default class CreditReport extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      loading: true,
      total_revenue: "",
      total_expense: "",
    };
  }

  componentDidMount = async () => {
    const itemList = await api.get(
      process.env.REACT_APP_API_URL + "/api/sale/getSalesCreditReport"
    );
    console.log("List: ", itemList);
    this.setState({
      itemList: itemList.data.data,
      loading: false,
    });
  };

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onClickAdd = (e) => {
    e.preventDefault();
    history.push("/addExpense");
  };

  downloadCSV = () => {
    const headers = [
      "Date",
      "Details",
      "Customer",
      "Branch",
      "Category",
      "Amount"
    ];
  
    const rows = [];
  
    // Iterate over itemList to build the rows
    this.state.itemList.forEach((data) => {
      if (!data) return;
  
      const isSale = Array.isArray(data.product_list); // Check for sale entry
  
      const date = data.dos ? moment(data.dos).format("DD MMM") : "";
  
      const brandDetails = isSale
        ? data.product_list[0]?.selectionOption?.label
        : `${data.product?.name || ""} ${data.product?.model || ""} ${data.product?.color || ""}`;
  
      const branch = isSale ? data.product_list[0]?.branch || "" : data.branch || "";
  
      const category = isSale ? data.product_list[0]?.category || "" : data.product?.category?.name || "";
  
      const sellingValue =
        isSale && data.product_list[0]?.selling_value
          ? parseFloat(data.product_list[0].selling_value).toFixed(2)
          : !isSale && data.selling_value
          ? parseFloat(data.selling_value).toFixed(2)
          : "";
  
      const customer = `${data.name || ""} - ${data.phone || ""}`;
  
      rows.push([date, brandDetails, customer, branch, category, sellingValue]);
    });
  
    // Add the header and rows to form the CSV content
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  
    // Create a downloadable link and trigger the download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_credit_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  
  render() {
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
                    <div className="col mt-3" style={props}>
                    <h4>Credit Report</h4>
                    <button className="btn btn-success mb-3" onClick={this.downloadCSV}>
                      Download
                    </button>
                      <div className="container">
                        {/* branch list */}
                        {this.state.loading ? (
                          <h1 className="text-center">Loading...</h1>
                        ) : this.state.itemList.length ? (
                          <div className="container">                            
                            <div
                              className="row"
                              style={{
                                display: "flex",
                              }}
                            >
                              <div
                                className="table table-striped sortable"
                                style={{ padding: "0.5rem" }}
                              >
                                <table className="inputTable searchable sortable">
                                  <thead>
                                    <th></th>
                                    <th>Date</th>
                                    <th>Details </th>
                                    <th>Customer</th>
                                    <th>Branch</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th></th>
                                    <th></th>
                                  </thead>
                                  {this.state.itemList.map((data, index) => {
                                    if (!data) return null;

                                    const isSale = Array.isArray(
                                      data.product_list
                                    ); // For sale entry

                                    const date = data.dos
                                      ? moment(data.dos).format("DD MMM")
                                      : "";

                                    const brandDetails = isSale
                                      ? data.product_list[0]?.selectionOption
                                          ?.label
                                      : `${data.product?.name || ""} ${
                                          data.product?.model || ""
                                        } ${data.product?.color || ""}`;

                                    const branch = isSale
                                      ? data.product_list[0]?.branch || ""
                                      : data.branch || "";

                                    const category = isSale
                                      ? data.product_list[0]?.category || ""
                                      : data.product?.category?.name || "";

                                    const sellingValue =
                                      isSale &&
                                      data.product_list[0]?.selling_value
                                        ? parseFloat(
                                            data.product_list[0].selling_value
                                          ).toFixed(2)
                                        : !isSale && data.selling_value
                                        ? parseFloat(
                                            data.selling_value
                                          ).toFixed(2)
                                        : "";

                                    return (
                                      <tbody key={index}>
                                        <tr>
                                          <td></td>
                                          <td>{date}</td>
                                          <td style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}>
                                          {brandDetails}</td>
                                          <td>{data.name + '-'+ data.phone}</td>
                                          <td>{branch}</td>
                                          <td>{category}</td>
                                          <td>{sellingValue}</td>
                                          <td></td>
                                          <td></td>
                                        </tr>
                                      </tbody>
                                    );
                                  })}
                                </table>
                              </div>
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
                            <h1 className="mt-4">Not found...</h1>
                          </div>
                        )}
                      </div>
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
