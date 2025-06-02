import React, { Component } from "react";
import AdminSidePanel from "./AdminSidePanel";
import "../../../assets/payroll/payroll.css";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import { createHashHistory } from "history";
import moment from "moment";
import api from "../../../api";
export const history = createHashHistory();

export default class Payroll extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      loading: true,
      from_date: "",
      to_date: "",
      selectedMonth: "Select Month",
      empReceiptsList: [],
      expenseList: [],
      total_revenue: "",
      total_expense: "",
    };

    this.curYear = new Date().getFullYear();

    this.month = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
  }

  componentDidMount = async () => {
    const today = new Date();
  // Get the day of the week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const dayOfWeek = today.getDay();
  // Calculate how many days to subtract to get to Monday
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  // Start of the week (Monday)
  const monday = new Date(today);
  monday.setDate(today.getDate() - diffToMonday);
  // End of the week (Sunday)
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  // Format both dates as YYYY-MM-DD
  const formatDate = (date) => date.toISOString().split('T')[0];
  const from_date = formatDate(monday);
  const to_date = formatDate(sunday);
// Now construct the API URL
const apiUrl = `${process.env.REACT_APP_API_URL}/api/admin/getProfitLoss?from_date=${from_date}&to_date=${to_date}`;

    const itemList = await api.get(
      apiUrl
    );
    console.log("List: ", itemList);
    let total_exp = 0;
    let total_sale = 0;

    // 1. Loop through each inventory item
    itemList.data.dayBookData.forEach((item) => {
      // Expense: purchase value (inward)
      if (item.status === "inward" && item.purchase_value) {
        total_exp += parseFloat(item.purchase_value) || 0;
      }


      // Bonus: If you have a nested product_list, handle it here (optional)
      if (Array.isArray(item.product_list)) {
        item.product_list.forEach((p) => {
          total_sale += parseFloat(p.selling_value || 0);
        });
      }
    });
    console.log("total_expense 1:", total_exp);
    console.log("total_revenue 1:", total_sale);

    let tot_exp = 0;
    let tot_sale = 0;    
    // 2. Add additional manual expenses and income
    if (Array.isArray(itemList.data.expenseList)) {
      itemList.data.expenseList.forEach((data) => {
        if (data.payment_type === "scheme") {
          tot_sale += parseFloat(data.credit_amount || 0);
        } else {
          tot_exp += parseFloat(data.debit_amount || 0);
        }
      });
    }

    console.log("total_expense 2:", tot_exp);
    console.log("total_revenue: 2", tot_sale);
    this.setState({
      itemList: itemList.data.dayBookData,
      expenseList: itemList.data.expenseList,
      total_expense: total_exp + tot_exp,
      total_revenue: total_sale + tot_sale,
      loading: false,
    });
  };

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onSubmit = async (e) => {
    e.preventDefault();

    let { from_date, to_date, branch } = this.state;
    branch = branch ? branch : "";
    try {
      const itemList = await api.get(
        process.env.REACT_APP_API_URL +
          "/api/admin/getProfitLoss?from_date=" +
          from_date +
          "&to_date=" +
          to_date +
          "&branch=" +
          branch
      );

      console.log("List: ", itemList);
      let total_exp = 0;
      let total_sale = 0;
      // 1. Loop through each inventory item
      itemList.data.dayBookData.forEach((item) => {
        // Expense: purchase value (inward)
        if (item.status === "inward" && item.purchase_value) {
          total_exp += parseFloat(item.purchase_value) || 0;
        }

        // Revenue: sale item (if sold)
        if (item.is_sale && item.selling_value) {
          total_sale += parseFloat(item.selling_value) || 0;
        }

        // Bonus: If you have a nested product_list, handle it here (optional)
        if (Array.isArray(item.product_list)) {
          item.product_list.forEach((p) => {
            total_sale += parseFloat(p.selling_value || 0);
          });
        }
      });

    let tot_exp = 0;
    let tot_sale = 0;
    // 2. Add additional manual expenses and income
    if (Array.isArray(itemList.data.expenseList)) {
      itemList.data.expenseList.forEach((data) => {
        if (data.payment_type === "scheme") {
          tot_sale += parseFloat(data.credit_amount || 0);
        } else {
          tot_exp += parseFloat(data.debit_amount || 0);
        }
      });
    }

      console.log("total_expense:", total_exp);
      console.log("total_revenue:", total_sale);
      this.setState({
        itemList: itemList.data.dayBookData,
        expenseList: itemList.data.expenseList,
        total_expense: total_exp + tot_exp,
        total_revenue: total_sale + tot_sale,
        loading: false,
      });
    } catch (err) {
      console.log("Error: ");
    }
  };

  downloadCSV = () => {
    const headers = [
      "Date",
      "Details",
      "Branch",
      "Category",
      "Credit",
      "Debit",
      "Profit",
    ];
  
    const rows = [];
  
    // Handle itemList (sale + purchase)
    this.state.itemList.forEach((data) => {
      const isSale = Array.isArray(data.product_list);
  
      const date = data.doi
        ? moment(data.doi).format("DD MMM")
        : data.dos
        ? moment(data.dos).format("DD MMM")
        : "";
  
      const brandDetails = isSale
        ? data.product_list[0]?.selectionOption?.label || ""
        : `${data.product?.name || ""} ${data.product?.model || ""} ${
            data.product?.color || ""
          }`;
  
      const branch = isSale
        ? data.product_list[0]?.branch || ""
        : data.branch || "";
  
      const category = isSale
        ? data.product_list[0]?.category || ""
        : data.product?.category?.name || "";
  
      const sellingValue =
        isSale && data.product_list[0]?.selling_value
          ? parseFloat(data.product_list[0].selling_value).toFixed(2)
          : "";
  
      const purchaseValue =
        data.status === "inward"
          ? parseFloat(data.selling_value).toFixed(2)
          : "";
  
      rows.push([
        date,
        brandDetails,
        branch,
        category,
        sellingValue,
        purchaseValue,
        "", // Profit not calculated per row
      ]);
    });
  
    // Handle expenseList
    this.state.expenseList.forEach((data) => {
      const date = moment(data?.dol).format("DD MMM");
  
      rows.push([
        date,
        data?.label || "",
        data?.branch || "",
        data?.payment_type || "",
        data?.payment_type === "scheme" ? data?.credit_amount || "" : "",
        data?.payment_type === "debit" ? data?.debit_amount || "" : "",
        "", // Profit not calculated per row
      ]);
    });
  
    // Add final row with total revenue, expense, profit
    rows.push([
      "",
      "",
      "",
      "",
      parseFloat(this.state.total_revenue).toFixed(2),
      parseFloat(this.state.total_expense).toFixed(2),
      (
        parseFloat(this.state.total_revenue) -
        parseFloat(this.state.total_expense)
      ).toFixed(2),
    ]);
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "profit_lost_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

  render() {
    console.log("this.state.itemList", this.state.itemList.length);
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
                      <div className="container">
                        {/* select month */}
                        <form onSubmit={this.onSubmit}>
                          <div className="row">
                            <div className="col">
                              <label htmlFor="doj">From Date</label>
                              <div className="form-group">
                                <input
                                  placeholder="Date"
                                  name="from_date"
                                  type="date"
                                  id="from_date"
                                  className="form-control"
                                  onChange={this.onChange}
                                />
                              </div>
                            </div>
                            <div className="col">
                              <label htmlFor="doj">To Date</label>
                              <div className="form-group">
                                <input
                                  placeholder="Date"
                                  name="to_date"
                                  type="date"
                                  id="to_date"
                                  className="form-control"
                                  onChange={this.onChange}
                                />
                              </div>
                            </div>
                            <div className="col">
                              <div className="form-group m-0 p-0">
                                <button className="btn btn-primary">
                                  <i
                                    className="fas fa-search p-2"
                                    style={{
                                      cursor: "pointer",
                                      fontSize: "20px",
                                    }}
                                  ></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        </form>
                        <button className="btn btn-success mb-3" onClick={this.downloadCSV}>
                          Download
                        </button>
                        {/* branch list */}
                        {this.state.loading ? (
                          <h1 className="text-center">Loading...</h1>
                        ) : this.state.itemList.length ? (
                          <div className="container">
                            <h4 className="my-3 text-right text-secondary">
                              Profit/Loss for {this.state.from_date} {" "}
                              {this.state.to_date} {" "}
                              {(
                                parseFloat(this.state.total_revenue).toFixed(
                                  2
                                ) -
                                parseFloat(this.state.total_expense).toFixed(2)
                              ).toFixed(2)}
                            </h4>
                            <div
                              className="row"
                              style={{
                                display: "flex",
                              }}
                            >
                              <div
                               className="table table-striped sortable" 
                               style={{fontSize: '11px'}}
                              >
                              <table className="inputTable searchable sortable">
                                  <thead>
                                    <th></th>
                                    <th>Date</th>
                                    <th>Details </th>
                                    <th>Branch</th>
                                    <th>Category</th>
                                    <th>Credit</th>
                                    <th>Debit</th>
                                    <th></th>
                                    <th></th>
                                  </thead>
                                  {this.state.itemList.map((data, index) => {
                                    if (!data) return null;

                                    const isSale = Array.isArray(
                                      data.product_list
                                    ); // For sale entry

                                    const date = data.doi
                                      ? moment(data.doi).format("DD MMM")
                                      : data.dos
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

                                    const purchaseValue =
                                      data.status === 'inward' ?                                         
                                        parseFloat(
                                          data.selling_value
                                        ).toFixed(2) : '';

                                    const sellingValue =
                                      isSale &&
                                      data.product_list[0]?.selling_value
                                        ? parseFloat(
                                            data.product_list[0].selling_value
                                          ).toFixed(2)
                                        : "";

                                    return (
                                      <tbody key={index}>
                                        <tr>
                                          <td></td>
                                          <td>{date}</td>
                                          <td style={{ wordWrap: 'break-word', whiteSpace: 'normal', maxWidth: '400px' }}>  
                                            {brandDetails}
                                          </td>
                                          <td>{branch}</td>
                                          <td>{category}</td>
                                          <td>{sellingValue}</td>
                                          <td>{purchaseValue}</td>
                                          <td></td>
                                          <td></td>
                                        </tr>
                                      </tbody>
                                    );
                                  })}

                                  {this.state.expenseList.map((data, index) => (
                                    <tbody>
                                      <td></td>
                                      <td>
                                        {moment(data?.dol).format("DD MMM")}
                                      </td>
                                      <td>
                                        {" "}
                                        {data?.label}
                                      </td>
                                      <td>
                                      {data?.branch}
                                      </td>
                                      <td>{data?.payment_type}</td>
                                      <td>
                                        {data?.payment_type === "scheme"
                                          ? data?.credit_amount
                                          : ""}
                                      </td>
                                      <td>
                                        {data?.payment_type === "debit"
                                          ? data?.debit_amount
                                          : ""}
                                      </td>
                                      <td></td>
                                      <td></td>
                                    </tbody>
                                  ))}
                                  <tbody>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td>
                                      {parseFloat(
                                        this.state.total_revenue
                                      ).toFixed(2)}
                                    </td>
                                    <td>
                                      {parseFloat(
                                        this.state.total_expense
                                      ).toFixed(2)}
                                    </td>                                    
                                    <td>
                                      {(
                                        parseFloat(
                                          this.state.total_revenue
                                        ).toFixed(2) -
                                        parseFloat(
                                          this.state.total_expense
                                        ).toFixed(2)
                                      ).toFixed(2)}
                                    </td>
                                    <td></td>
                                  </tbody>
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
