import axios from "axios";
import React, { Component } from "react";
import AdminSidePanel from "./AdminSidePanel";
import "../../../assets/payroll/payroll.css";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import { createHashHistory } from "history";
import moment from "moment";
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
    const itemList = await axios.get(
      process.env.REACT_APP_API_URL + "/api/admin/getDayBook"
    );
    console.log("List: ", itemList);
    let total_exp = 0;
    let total_sale = 0;

    // 1. Loop through each inventory item
    itemList.data.forEach((item) => {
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

    // 2. Add additional manual expenses and income
    if (Array.isArray(itemList.data.expenseList)) {
      itemList.data.expenseList.forEach((data) => {
        if (data.expense === "expense") {
          total_exp += parseFloat(data.amount || 0);
        } else {
          total_sale += parseFloat(data.amount || 0);
        }
      });
    }

    console.log("total_expense:", total_exp);
    console.log("total_revenue:", total_sale);
    this.setState({
      itemList: itemList.data,
      total_expense: total_exp,
      total_revenue: total_sale,
      loading: false,
    });
  };

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onClickAdd = (e) => {
    e.preventDefault();
    history.push("/addExpense");
  };

  onSubmit = async (e) => {
    e.preventDefault();

    let { from_date, to_date, branch } = this.state;
    branch = branch ? branch : "";
    try {
      const itemList = await axios.get(
        process.env.REACT_APP_API_URL +
          "/api/admin/getDayBook?from_date=" +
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

      // 2. Add additional manual expenses and income
      if (Array.isArray(itemList.data.expenseList)) {
        itemList.data.expenseList.forEach((data) => {
          if (data.expense === "expense") {
            total_exp += parseFloat(data.amount || 0);
          } else {
            total_sale += parseFloat(data.amount || 0);
          }
        });
      }

      console.log("total_expense:", total_exp);
      console.log("total_revenue:", total_sale);
      this.setState({
        itemList: itemList.data.dayBookData,
        expenseList: itemList.data.expenseList,
        total_expense: total_exp,
        total_revenue: total_sale,
        loading: false,
      });
    } catch (err) {
      console.log("Error: ");
    }
  };

  render() {
    return (
      <Consumer>
        {(value) => {
          let { user } = value;

          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          if (user && user.role !== "admin" && user.role !== "branch")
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
                                &nbsp;&nbsp;
                                <button
                                  className="btn btn-primary"
                                  onClick={this.onClickAdd}
                                  style={{ marginTop: "0px" }}
                                >
                                  <i
                                    className="fas fa-user-plus p-2"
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
                                style={{ padding: "0.5rem" }}
                              >
                                <table className="inputTable searchable sortable">
                                  <thead>
                                    <th></th>
                                    <th>Date</th>
                                    <th>Details </th>
                                    <th>Branch</th>
                                    <th>Category</th>
                                    <th>SALE</th>
                                    <th>PURCHASE</th>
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
                                      !isSale && data.selling_value
                                        ? parseFloat(
                                            data.selling_value
                                          ).toFixed(2)
                                        : "";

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
                                          <td>{brandDetails}</td>
                                          <td>{branch}</td>
                                          <td>{category}</td>
                                          <td>{purchaseValue}</td>
                                          <td>{sellingValue}</td>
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
                                        {moment(data?.doe).format("DD MMM")}
                                      </td>
                                      <td>
                                        {" "}
                                        {data?.brand} {" - "} {data?.content}{" "}
                                      </td>
                                      <td></td>
                                      <td>{data?.expense}</td>
                                      <td>
                                        {data?.expense === "scheme"
                                          ? data?.amount
                                          : ""}
                                      </td>
                                      <td>
                                        {data?.expense === "expense"
                                          ? data?.amount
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
                                        this.state.total_expense
                                      ).toFixed(2)}
                                    </td>
                                    <td>
                                      {parseFloat(
                                        this.state.total_revenue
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