import React, { Component } from "react";
import { Redirect, Link } from "react-router-dom";
import { Spring } from "react-spring/renderprops";
import moment from "moment";
import { createHashHistory } from "history";

import AdminSidePanel from "../AdminSidePanel";
import "../../../../assets/payroll/payroll.css";
import { Consumer } from "../../../../context";
import api from "../../../../api";
import noEmp from "../../../../assets/images/noEmp.png";
import "./ledger.css";

export const history = createHashHistory();

export default class BankLedger extends Component {
  state = {
    itemList: [],
    loading: true,
    cash_types: [{ name: "Cash" }, { name: "Card" }, {name: "Gpay"}],
    cash_type: 'Select..',
    from: "",
    to: "",
    empReceiptsList: [],
    expenseList: [],
    total_revenue: "",
    total_expense: "",
    showSettleModal: false,
    selectedLedger: null,
    settleAmount: "",
    settleDate: "",
    addLedgerModal: false,
    showViewModal: false,
    branchList: [],
    newLedger: {
      branch: "Select Branch",
      label: "",
      amount: "",
      date: moment().format("YYYY-MM-DD"),
      type: "credit",
      remark: ""
    },
    labelList: [],
    branchList: [],
    searchBranch: "",
    from_branch: "",
    to_branch: "",
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  };

  async componentDidMount() {
    const labelList = await api.get(process.env.REACT_APP_API_URL +"/api/label/getLabelList");
    const branchList = await api.get(
      process.env.REACT_APP_API_URL + "/api/branch/getBranchList"
    );
    this.setState({ labelList: labelList.data , branchList: branchList.data});
    this.fetchSalesLedger(this.state.currentPage);
  }

  onBranchSelect = (name, branch) => this.setState({[name]: branch });

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onInitialSelect = (cash_type) => {
    this.setState({
      disabled: false,
    });
    this.setState({ cash_type });
  }


  handleSearch = async () => {
    const {  from, to, searchBranch } = this.state;
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    if(searchBranch) params.append("branch", searchBranch);

    console.log('params', params);
    try {
      const res = await api.get(`${process.env.REACT_APP_API_URL}/api/sale/getSalesLedgerList?${params.toString()}`);
      this.setState({ itemList: res.data.data });
    } catch (err) {
      console.error("Search error:", err);
    }
  };  

  fetchSalesLedger = async (page = 1) => {
    this.setState({ loading: true });

    const [salesLedgerRes, branchListRes] = await Promise.all([
      api.get(
        `${process.env.REACT_APP_API_URL}/api/sale/getSalesLedgerListWithPagination?page=${page}&limit=${this.state.limit}`
      ),
      api.get(`${process.env.REACT_APP_API_URL}/api/branch/getBranchList`),
    ]);

    this.setState({
      itemList: salesLedgerRes?.data?.data || [],
      branchList: branchListRes?.data || [],
      loading: false,
      currentPage: salesLedgerRes?.data?.currentPage,
      totalPages: salesLedgerRes?.data?.totalPages,
    });
  };

  handleSettleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleSettleSubmit = async () => {
    const { selectedLedger, settleAmount, settleDate, cash_type } = this.state;
    let selectedLedgerId;
    if(selectedLedger.ledgerid) {
      selectedLedgerId = selectedLedger.ledgerid;
    }else {
      selectedLedgerId = selectedLedger._id;
    }
    console.log("selectedLedger", selectedLedgerId);
    try {
      await api.post(`${process.env.REACT_APP_API_URL}/api/sale/updateLedger`, {
        ledgerId: selectedLedgerId,
        amount: settleAmount,
        date: settleDate,
        cash_type: cash_type,
        debit_amount: selectedLedger.debit_amount
      });
      this.fetchSalesLedger(1);
      this.setState({
        showSettleModal: false,
        selectedLedger: null,
      });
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

  openAddLedgerModal = () => {
    this.setState({
      addLedgerModal: true,
      newLedger: {
        branch: "",
        label: "",
        amount: "",
        date: moment().format("YYYY-MM-DD"),
        type: "credit",
        remark: ""
      },
    });
  };

  closeAddLedgerModal = () => {
    this.setState({ addLedgerModal: false, editMode: false });
  };

  handleAddLedgerChange = (e) => {
    const { name, value } = e.target;
    this.setState((prevState) => ({
      newLedger: {
        ...prevState.newLedger,
        [name]: value,
      },
    }));
  };

  openEditLedgerModal = (ledger) => {
    this.setState({
      addLedgerModal: true,
      editMode: true,
      editingLedgerId: ledger._id,
      newLedger: {
        branch: ledger.branch,
        label: ledger.label,
        amount: ledger.credit_amount > 0 ? ledger.credit_amount : ledger.debit_amount,
        date: ledger.dol,
        type: ledger.type,
        remark: ledger.remark
      },
    });
  };

  handleViewLedger = async (ledger) => {
    console.log('ledger', ledger);
    let selectedLedgerId;
    if(ledger.ledgerid) {
      selectedLedgerId = ledger.ledgerid;
    }else {
      selectedLedgerId = ledger._id;
    }
    const res = await api.get(
      `${process.env.REACT_APP_API_URL}/api/sale/getLedgerById/${selectedLedgerId}`
    );
    console.log("Ledger Data:", res.data.data); // Check if the response contains the expected data
    this.setState({ viewLedgerData: res.data.data, showViewModal: true });
  };

  handleAddLedgerSubmit = async () => {
    const { newLedger } = this.state;
    const payload = {
      label: newLedger.label,
      branch: newLedger.branch,
      dol: newLedger.date,
      credit_amount: (newLedger.type === "credit" || newLedger.type === "scheme")? newLedger.amount : 0,
      debit_amount: newLedger.type === "debit" ? newLedger.amount : 0,
      type: newLedger.type,
      remark: newLedger.remark
    };

    try {
      if (this.state.editMode) {
        await api.post(
          `${process.env.REACT_APP_API_URL}/api/sale/addLedgerEntry`,
          {
            ledgerId: this.state.editingLedgerId,
            ...payload,
          }
        );
        this.setState({
          editMode: false
        });
      } else {
        await api.post(
          `${process.env.REACT_APP_API_URL}/api/sale/addLedgerEntry`,
          payload
        );
      }
      this.fetchSalesLedger(1);
      this.setState({ addLedgerModal: false });
    } catch (err) {
      console.error("Error adding ledger entry:", err);
    }
  };

  handleDeleteLedger = async (ledgerId) => {
    if (window.confirm("Are you sure you want to delete this ledger entry?")) {
      await api.delete(
        `${process.env.REACT_APP_API_URL}/api/sale/deleteLedger/${ledgerId}`
      );
      this.fetchSalesLedger(1);
    }
  };

  downloadCSV = () => {
    const headers = ["Date", "Details", "Branch", "PayType", "Credit", "Debit", "Remark"];
    const rows = this.state.itemList.map((data) => [
      data.dol,
      data.label,
      data.branch,
      data.payment_type,
      data.credit_amount,
      data.debit_amount,
      data.remark
    ]);
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ledger_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

  renderLedgerTable() {
    const { itemList } = this.state;

    return (
      <table className="inputTable searchable sortable table table-striped" style={{fontSize: '12px'}}>
        <thead>
          <tr>
            <th></th>
            <th>Date</th>
            <th className="details">Details</th> {/* Apply class for styling */}
            <th>Branch</th>
            <th>PayType</th>
            <th>Credit</th>
            <th>Debit</th>
            <th></th>
            <th></th>
            <th></th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {itemList.map((data, index) => (
            <tr key={index}>
              <td></td>
              <td>{data.dol}</td>
              <td className="details">{data.label}</td>{" "}
              {/* Apply class for styling */}
              <td>{data.branch}</td>
              <td>{data.payment_type}</td>
              <td>{data.credit_amount}</td>
              <td>{data.debit_amount}</td>
              <td>
                {(!data.is_settled) && (
                  <span
                    style={{
                      cursor: "pointer",
                      color: "blue",
                      textDecoration: "underline",
                    }}
                    onClick={() => this.openSettleModal(data)}
                  >
                    Settle
                  </span>
                )}
              </td>
              <td>
              {data.saleid && (
                <button
                  className="btn btn-info btn-sm"
                  onClick={() => this.handleViewLedger(data)}
                >
                  View
                </button>
              )}
              </td>
              <td>
                {!data.saleid && (
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => this.openEditLedgerModal(data)}
                  >
                    Edit
                  </button>
                )}
              </td>
              <td>
                {!data.saleid && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => this.handleDeleteLedger(data._id)}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  renderSettleModal() {
    const { settleAmount, settleDate } = this.state;

    return (
      <div
        className="modal fade show d-block"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Settle Ledger</h5>
              <button
                type="button"
                className="close"
                onClick={this.closeSettleModal}
              >
                <span>&times;</span>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  name="settleAmount"
                  value={settleAmount}
                  className="form-control"
                  onChange={this.handleSettleChange}
                />
              </div>
              <div className="form-group">
              <label htmlFor="team">Cash Type</label>
              <select
                className="form-control"
                onChange={(e) =>
                  this.onInitialSelect(e.target.value)
                }
              >
                <option>Select</option>
                {this.state.cash_types.map((data) => (
                  <option value={data.name}>
                    {data.name}
                  </option>
                ))}
              </select>
            </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="settleDate"
                  value={settleDate}
                  className="form-control"
                  onChange={this.handleSettleChange}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={this.closeSettleModal}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={this.handleSettleSubmit}
              >
                Settle
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render View Modal
  renderViewModal = () => {
    const { viewLedgerData, showViewModal } = this.state;
    console.log("renderViewModal", showViewModal);

    //if (!showViewModal) return null; // Don't show the modal if showViewModal is false

    return (
      <div
        className="modal fade show d-block"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <div
          className="modal-dialog"
          style={{ maxWidth: "90%", margin: "1.75rem auto" }}
        >
          <div className="modal-content" style={{ height: "80%" }}>
            <div className="modal-header">
              <h5 className="modal-title">Ledger Details</h5>
              <button
                type="button"
                className="close"
                onClick={this.closeViewModal}
              >
                <span>&times;</span>
              </button>
            </div>
            <div className="modal-body">
              {viewLedgerData && viewLedgerData.length > 0 ? (
                <div className="table-container" style={{ maxHeight: "70%" }}>
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>Sale ID</th>
                        <th>Label</th>
                        <th>Branch</th>
                        <th>Payment Type</th>
                        <th>Credit Amount</th>
                        <th>Debit Amount</th>
                        <th>Date of Ledger</th>
                        <th>Created At</th>
                        <th>Is Settled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewLedgerData.map((ledger, index) => (
                        <tr key={index}>
                          <td>{ledger.saleid}</td>
                          <td>{ledger.label}</td>
                          <td>{ledger.branch}</td>
                          <td>{ledger.payment_type}</td>
                          <td>{ledger.credit_amount}</td>
                          <td>{ledger.debit_amount}</td>
                          <td>{ledger.dol}</td>
                          <td>
                            {new Date(ledger.created_at).toLocaleString()}
                          </td>
                          <td>{ledger.is_settled ? "Yes" : "No"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No ledger data available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Close View Modal function
  closeViewModal = () => {
    this.setState({ showViewModal: false });
  };

  renderAddLedgerModal() {
    const { newLedger, branchList } = this.state;

    return (
      <div
        className="modal fade show d-block"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Add Ledger Entry</h5>
              <button
                type="button"
                className="close"
                onClick={this.closeAddLedgerModal}
              >
                <span>&times;</span>
              </button>
            </div>
            <div className="modal-body">
              {[ "label", "branch", "amount", "date", "type", "remark"].map(
                (field, idx) => {
                  if (field === "label") {
                    return (
                    <div className="form-group" key={idx}>
                      <label>Label</label>
                      <select
                        name="label"
                        className="form-control"
                        value={newLedger.label}
                        onChange={this.handleAddLedgerChange}
                      >
                        <option> Select Label</option>
                        {this.state.labelList.map((data) => (
                          <option value={data.name}>
                            {data.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    );
                  }
                  if(field === "remark") {
                    return (
                      <div className="form-group" key={idx}>
                        <label>
                          {field.charAt(0).toUpperCase() + field.slice(1)}
                        </label>
                        <input
                          name={field}
                          type="text"
                          className="form-control"
                          value={newLedger[field]}
                          onChange={this.handleAddLedgerChange}
                        />
                      </div>
                    );
                  }
                  if (field === "type") {
                    return (
                      <div className="form-group" key={idx}>
                        <label>Type</label>
                        <select
                          name="type"
                          className="form-control"
                          value={newLedger.type}
                          onChange={this.handleAddLedgerChange}
                        >
                          <option value="credit">Credit</option>
                          <option value="debit">Debit</option>
                          <option value="scheme">Scheme</option>
                        </select>
                      </div>
                    );
                  }
                  if (field === "branch") {
                    return (
                      <div className="form-group" key={idx}>
                        <label>Branch</label>
                        <select
                          name="branch"
                          className="form-control"
                          value={newLedger.branch}
                          onChange={this.handleAddLedgerChange}
                        >
                          <option value="">Select</option>
                          {branchList.map((branch, i) => (
                            <option key={i} value={branch.name}>
                              {branch.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }
                  return (
                    <div className="form-group" key={idx}>
                      <label>
                        {field.charAt(0).toUpperCase() + field.slice(1)}
                      </label>
                      <input
                        name={field}
                        type={
                          field === "amount"
                            ? "number"
                            : field === "date" ?? "date"
                        }
                        className="form-control"
                        value={newLedger[field]}
                        onChange={this.handleAddLedgerChange}
                      />
                    </div>
                  );
                }
              )}
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={this.closeAddLedgerModal}
              >
                Close
              </button>
              <button
                className="btn btn-success"
                onClick={this.handleAddLedgerSubmit}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= this.state.totalPages) {
      this.setState({ currentPage: newPage }, () => {
        this.fetchSalesLedger(newPage);
      });
    }
  };

  renderPagination() {
    const { currentPage, totalPages } = this.state;
    return (
      <div>
        <button
          className="btn btn-primary"
          onClick={() => this.handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        <span>
          {" "}
          Page {currentPage} of {totalPages}{" "}
        </span>
        <button
          className="btn btn-primary"
          onClick={() => this.handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    );
  }

  render() {
    const {
      showSettleModal,
      addLedgerModal,
      itemList,
      loading,
      showViewModal,
    } = this.state;

    return (
      <Consumer>
        {() => {
          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          return (
            <Spring
              from={{ opacity: 0 }}
              to={{ opacity: 1 }}
              config={{ duration: 300 }}
            >
              {(props) => (
                <div className="row m-0" style={{ height: "100vh" }}>
                  <div className="col-2 p-0 leftPart">
                    <AdminSidePanel />
                  </div>
                  <div className="col mt-3" style={props}>
                    <h4>Bank Ledger</h4>
                    <div className="container">
                      <div className="text-right mb-2">
                        <button
                          className="btn btn-primary"
                          onClick={this.openAddLedgerModal}
                        >
                          <i
                            className="fas fa-user-plus p-2"
                            style={{ fontSize: "20px" }}
                          />
                        </button>
                      </div>
                      
                    <div className="d-flex justify-content-between align-items-center my-6">                    
                      <div>
                        <label>From:</label>
                        <input
                          type="date"
                          className="form-control"
                          value={this.state.from}
                          onChange={(e) => this.setState({ from: e.target.value })}
                        />
                      </div>

                      <div>
                        <label>To:</label>
                        <input
                          type="date"
                          className="form-control"
                          value={this.state.to}
                          onChange={(e) => this.setState({ to: e.target.value })}
                        />
                      </div>
                      <div>
                          <label htmlFor="team">Branch</label>
                          <select className="form-control"
                        value={this.state.searchBranch}
                        onChange={(e) =>
                                  this.onBranchSelect('searchBranch',e.target.value)
                                }>
                        <option value={"All"}>All</option>
                        {this.state.branchList.map((data) => (
                            <option value={data.name}>{data.name}</option>
                        ))
                        }
                        <option value={"None"}>None</option>
                        </select>
                        </div>
                      <button className="btn btn-primary" onClick={this.handleSearch}>
                        Search
                      </button>

                    <button className="btn btn-success" onClick={this.downloadCSV}>
                        Download
                    </button>
                    </div>
                    <hr/>
                      {loading ? (
                        <h3 className="text-center">Loading...</h3>
                      ) : itemList.length ? (
                        this.renderLedgerTable()
                      ) : (
                        <div className="text-center text-secondary mt-5">
                          <img src={noEmp} alt="No Data" height="200" />
                          <h4 className="mt-4">Not found...</h4>
                        </div>
                      )}
                      <div className="right">{this.renderPagination()}</div>
                    </div>
                  </div>
                  {showSettleModal && this.renderSettleModal()}
                  {addLedgerModal && this.renderAddLedgerModal()}
                  {showViewModal && this.renderViewModal()}
                </div>
              )}
            </Spring>
          );
        }}
      </Consumer>
    );
  }
}
