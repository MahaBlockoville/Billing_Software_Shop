import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import "toasted-notes/src/styles.css";
import { createHashHistory } from "history";
import api from "../../../api";
import axios from "axios";
export const history = createHashHistory();

//import "../../../assets/add-category/addCategory.css";

export default class DayBook extends Component {
  constructor() {
    super();

    this.state = {
      ledgerList: [],
      itemList: [],
      opening_balance: 0,
      closing_balance: 0,
      loading: true,
      from: '',
      branch: ''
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
    console.log("admin profile: ", adminRes.data.user);

    this.setState({
      admin: adminRes.data.user,
    });
    let itemList;
    if (adminRes.data.user && adminRes.data.user.role === "branch") {
      this.setState({
        branch: adminRes.data.user.name
      });
      itemList = await api.get(
        process.env.REACT_APP_API_URL + "/api/admin/getDayBook?branch=" +
        adminRes.data.user.name
      );
    }else {
      itemList = await api.get(
        process.env.REACT_APP_API_URL + "/api/admin/getDayBook"
      );
    }
    console.log("List: ", itemList);
    this.setState({
      itemList: itemList.data.data,
      ledgerList: itemList.data.ledgerData,
      opening_balance: itemList.data.opening_balance,
      closing_balance: itemList.data.closing_balance,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (itemList) => {
    this.setState({ itemList });
  };

  downloadCSV = () => {
    const { opening_balance, closing_balance, itemList, ledgerList } = this.state;
    const csvRows = [];
    // ✅ First row with Opening and Closing balance
    csvRows.push(`Opening Balance:,${opening_balance},Closing Balance:,${closing_balance}`);
    // ✅ Add a blank row
    csvRows.push("");
    // ✅ Table headers
    csvRows.push("Date,Details,Branch,Type,Credit,Debit");
    // ✅ Table data
    itemList.forEach((data) => {
      const isSale = data.product_list;
      const brandLabel = isSale
        ? data.product_list?.selectionOption?.label
        : data.label || "";
  
      const branch = isSale ? data.product_list?.branch : data.branch || "";
      const date = data.dol || data.dos || "";
  
      let credit = "";
      if (isSale) {
        const discount = parseFloat(data.product_list?.discount || 0);
        const sellingValue = parseFloat(data.product_list?.selling_value || 0);
        const tenure = parseFloat(data?.tenure || 0);
        const financeName = parseFloat(data?.finance_name || 0);
      
        if (data.payment_type === "EMI" || data.payment_type === "Credit") {
          credit = (tenure - discount).toFixed(2);
        } else if (data.payment_type === "Other") {
          credit = (financeName > 0 ? financeName : 0) - discount;
          credit = credit.toFixed(2);
        } else {
          credit = (sellingValue - discount).toFixed(2);
        }
      }      
  
      const debit = data.debit_amount || "";
  
      csvRows.push([
        date,
        `"${brandLabel}"`,
        branch,
        data.payment_type || "",
        credit,
        debit
      ].join(","));
    });

    ledgerList.forEach((data) => {
      csvRows.push([
        data.created_at,
        `"${data.label}"`,
        data.branch,
        data.payment_type || "",
        data.credit_amount,
        data.debit_amount
      ].join(","));
    });
  
    // ✅ Convert to CSV and trigger download
    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "day_close_report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };  


  handleSearch = async () => {
    const {  from, branch } = this.state;
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if(branch) params.append('branch', branch);
    console.log('params', params);
    try {
      const res = await api.get(`${process.env.REACT_APP_API_URL}/api/admin/getDayBook?${params.toString()}`);
      this.setState({
         itemList: res.data.data,
         ledgerList: res.data.ledgerData,
          opening_balance: res.data.opening_balance,
          closing_balance: res.data.closing_balance,
      });
    } catch (err) {
      console.error("Search error:", err);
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
                      <h3>Day Close Report</h3>
                      <hr />

                      <div className="d-flex align-items-center my-6">                    
                      <div>
                        <label>Date:</label>
                        <input
                          type="date"
                          className="form-control"
                          value={this.state.from}
                          onChange={(e) => this.setState({ from: e.target.value })}
                        />
                      </div>
                      {'\u00A0\u00A0'}

                      <button className="btn btn-primary my-2" onClick={this.handleSearch}>
                        Search
                      </button>
                      {'\u00A0\u00A0'}
                      
                    <button className="btn btn-primary my-2" onClick={this.downloadCSV}>
                      Download
                    </button>
                    </div>
                      <div className="row">
                        <div className="col">
                          <span>
                          <strong>Opening Balance</strong>
                            : {this.state.opening_balance}
                          </span>

                        </div>
                        <div className="col">
                        <span>
                          <strong>Closing Balance</strong>
                            : {this.state.closing_balance}
                          </span>
                        </div>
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
                                        (data?.tenure)  
                                        : (data.payment_type === 'Other') ? 
                                        (
                                          (
                                            (parseFloat(data.finance_name) > 0 ? parseFloat(data.finance_name) : 0) 
                                          ) - 
                                          (parseFloat(data.product_list?.discount) || 0)
                                        )                                      
                                        : data.payment_type === 'Credit' ? data.credit_amount :
                                        (data.product_list?.selling_value - data.product_list?.discount) 
                                        : ''}</td>
                                        <td>{data.debit_amount}</td>
                                        <td></td>
                                        <td></td>
                                      </tr>
                                    );
                                  })}

                                {this.state.ledgerList.map((data, index) => {            
                                    return (
                                      <tr key={index}>
                                        <td>{data.created_at}</td>
                                        <td style={{ wordWrap: 'break-word', whiteSpace: 'normal', maxWidth: '400px' }}>  
                                          {data.label}  
                                        </td>  
                                        <td>{data.branch}</td>
                                        <td>{data.payment_type}</td>

                                        <td>{data.credit_amount}</td>
                                        <td></td>
                                        <td></td>
                                        <td></td>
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
