import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../context";
import AdminSidePanel from "./Admin/AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../assets/images/noEmp.png";
import "toasted-notes/src/styles.css";
import { createHashHistory } from "history";
import api from "../../api";
import moment from "moment";
export const history = createHashHistory();

//import "../../../assets/add-category/addCategory.css";

export default class QuotationList extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      addLedgerModal: false,
      loading: true,
    };
  }

  componentDidMount = async () => {
    const itemList = await api.get(
      process.env.REACT_APP_API_URL + "/api/quotation/getQuotationList"
    );
    console.log("List: ", itemList);
    this.setState({
      itemList: itemList.data.data,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (itemList) => {
    this.setState({ itemList });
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

    
  renderAddLedgerModal() {
    const { newLedger, branchList , addLedgerModal } = this.state;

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
              {["branch", "label", "amount", "date", "type"].map(
                (field, idx) => {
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
                            : field === "date"
                            ? "date"
                            : "text"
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

  handleAddLedgerSubmit = async () => {
    const { newLedger } = this.state;
    const payload = {
      label: newLedger.label,
      branch: newLedger.branch,
      dol: newLedger.date,
      credit_amount: (newLedger.type === "credit" || newLedger.type === "scheme")? newLedger.amount : 0,
      debit_amount: newLedger.type === "debit" ? newLedger.amount : 0,
      type: newLedger.type,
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
                    <div className="col " style={props}>
                      <h3>Quotation</h3>
                      <hr />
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
                        
                        <button className="btn btn-primary my-2" onClick={this.downloadCSV}>
                          Download
                        </button> 
                      </div>                     
                    <hr />

                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.itemList.length ? (
                        <div className="container">
                          <div className="row" style={{ display: "flex" }}>
                            <div className="table table-striped sortable">
                              <table className="inputTable searchable sortable">
                                <thead>
                                  <tr>
                                    <th>Date</th>
                                    <th>Details</th>
                                    <th>Branch</th>
                                    <th>Type</th>
                                    <th>Credit</th>
                                    <th>Debit</th>
                                    <th></th>
                                    <th></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {this.state.itemList.map((data, index) => {
                                    const isSale = data.product_list;
                                    const brandLabel = isSale
                                      ? data.product_list?.selectionOption?.label
                                      : data.label;                      
                                    const branch = isSale ? data.product_list?.branch : data.branch;                      
                                    const date = data.dol || data.dos;                      
                                    return (
                                      <tr key={index}>
                                        <td>{date}</td>
                                        <td style={{ wordWrap: 'break-word', whiteSpace: 'normal', maxWidth: '400px' }}>  
                                          {brandLabel}  
                                        </td>  
                                        <td>{branch}</td>
                                        <td>{data.payment_type}</td>
                                        <td>{data.product_list ? 
                                        (data.payment_type === 'EMI'|| data.payment_type === 'Credit') 
                                        ?
                                        (data?.tenure - data.product_list?.discount)  
                                        :
                                        (data.product_list?.selling_value - data.product_list?.discount) 
                                        : ''}</td>
                                        <td>{data.debit_amount}</td>
                                        <td></td>
                                        <td></td>
                                        <td>
                                          <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => this.handleDeleteLedger(data._id)}
                                          >
                                            Delete
                                          </button>
                                      </td>
                                      </tr>
                                    );
                                  })}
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
                          <h1 className="mt-4">No Category found...</h1>
                        </div>
                      )}
                    </div>
                    {this.state.addLedgerModal && this.renderAddLedgerModal()}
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
