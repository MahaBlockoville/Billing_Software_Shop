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
import { Link } from "react-router-dom/cjs/react-router-dom.min";
export const history = createHashHistory();

export default class BankLedger extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      loading: true,
      from_date: "",
      to_date: "",
      empReceiptsList: [],
      expenseList: [],
      total_revenue: "",
      total_expense: "",
      showSettleModal: false,
      selectedLedger: null,
      settleAmount: "",
      settleDate: "",    
    };

  }

  componentDidMount = async () => {
    const itemList = await api.get(
      process.env.REACT_APP_API_URL + "/api/sale/getSalesLedgerList"
    );
    console.log("getSalesLedgerList List: ", itemList);
    let total_exp = 0;
    let total_sale = 0;
    this.setState({
      itemList: itemList.data.data,
      total_expense: total_exp,
      total_revenue: total_sale,
      loading: false,
    });
  };


  handleSettleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };
  
  handleSettleSubmit = async () => {
    const { selectedLedger, settleAmount, settleDate } = this.state;
    try {
      await api.post(`${process.env.REACT_APP_API_URL}/api/sale/updateLedger`, {
        ledgerId: selectedLedger._id,
        amount: settleAmount,
        date: settleDate,
      });
  
      // Refresh list
      const itemList = await api.get(`${process.env.REACT_APP_API_URL}/api/sale/getSalesLedgerList`);
      this.setState({ itemList: itemList.data.data, showSettleModal: false, selectedLedger: null });
    } catch (err) {
      console.error("Error updating ledger:", err);
    }
  };

  openSettleModal = (ledger) => {
    this.setState({
      showSettleModal: true,
      selectedLedger: ledger,
      settleDate: moment().format("YYYY-MM-DD"),
    });
  };
  
  closeSettleModal = () => {
    this.setState({ showSettleModal: false, selectedLedger: null });
  };
  

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onClickAdd = (e) => {
    e.preventDefault();
    history.push("/addLedger");
  };

  onSubmit = async (e) => {
    e.preventDefault();

    let { from_date, to_date, branch } = this.state;
    branch = branch ? branch : "";
    try {
      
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
                    <h4>Bank Ledger</h4>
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
                                    <th>Credit</th>
                                    <th>Debit</th>
                                    <th></th>
                                  </thead>
                                  {this.state.itemList.map((data, index) => {
                                    if (!data) return null;
                                    return (
                                      <tbody key={index}>
                                        <tr>
                                          <td></td>
                                          <td>{data.dol}</td>
                                          <td>{data.label}</td>
                                          <td>{data.branch}</td>
                                          <td>{data.credit_amount}</td>
                                          <td>{data.debit_amount}</td>
                                          <td>{data.is_settled === false ? 
                                          <span
                                          style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
                                          onClick={() => this.openSettleModal(data)}
                                        >
                                          Settle
                                        </span>                                        
                                     : ''
                                     }</td>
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
                  {this.state.showSettleModal && (
  <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
    <div className="modal-dialog" role="document">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Settle Ledger</h5>
          <button type="button" className="close" onClick={this.closeSettleModal}>
            <span>&times;</span>
          </button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              name="settleAmount"
              value={this.state.settleAmount}
              className="form-control"
              onChange={this.handleSettleChange}
            />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              name="settleDate"
              value={this.state.settleDate}
              className="form-control"
              onChange={this.handleSettleChange}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={this.closeSettleModal}>Close</button>
          <button type="button" className="btn btn-primary" onClick={this.handleSettleSubmit}>Settle</button>
        </div>
      </div>
    </div>
  </div>
)}
                </>
              )}
            </Spring>
          );
        }}
      </Consumer>
    );
  }
}
