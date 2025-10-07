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

export default class SalePersonReport extends Component {
  constructor() {
    super();

    this.state = {
      incentiveList: [],
      filteredList: [],
      loading: true,
      total_revenue: "",
      total_expense: "",
      fromDate: "",
      toDate: "", 
      search: ""   
    };
  }

  componentDidMount = async () => {
    const incentiveList = await api.get(
      process.env.REACT_APP_API_URL + "/api/admin/incentiveReport"
    );
    console.log("List: ", incentiveList);
    this.setState({
      incentiveList: incentiveList.data.data,
      filteredList: incentiveList.data.data,
      loading: false,
    });
  };

  onChange = (e) => this.setState({ [e.target.name]: e.target.value });

  onSearchChange = (e) => {
    this.setState({ search: e.target.value.toLowerCase() }, this.applyFilters);
  };
  
  applyFilters = () => {
    const { search, fromDate, toDate, incentiveList } = this.state;
  
    const filtered = incentiveList.filter((item) => {
      const matchesSearch =
        item.sales_person.toLowerCase().includes(search) ||
        item.product_name.toLowerCase().includes(search) ||
        item.branch.toLowerCase().includes(search) ||
        item.date.toLowerCase().includes(search);
  
      const itemDate = new Date(item.date); // Ensure your item.date is in 'YYYY-MM-DD' format
      const from = fromDate ? new Date(fromDate) : null;
      const to = toDate ? new Date(toDate) : null;
  
      const matchesFromDate = from ? itemDate >= from : true;
      const matchesToDate = to ? itemDate <= to : true;
  
      return matchesSearch && matchesFromDate && matchesToDate;
    });
  
    this.setState({ filteredList: filtered });
  };  

  onFromDateChange = (e) => {
    this.setState({ fromDate: e.target.value }, this.applyFilters);
  };
  
  onToDateChange = (e) => {
    this.setState({ toDate: e.target.value }, this.applyFilters);
  };

  downloadCSV = () => {
    const headers = ["Date", "SalesPerson", "Product", "Branch", "Incentive", "Amount"];
    const rows = this.state.filteredList.map((data) => [
      new Date(data.date).toISOString().slice(0, 10),
      data.sales_person,
      data.product_name,
      data.branch,
      data.incentive_value,
      data.selling_value,
    ]);
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "incentive_report.csv");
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
                    <h4>Incentive Report</h4>

                    <div className="d-flex justify-content-between align-items-center my-3 gap-2 flex-wrap">
                      <input
                        type="text"
                        className="form-control w-25"
                        placeholder="Search by SalesPerson, Product or Branch"
                        value={this.state.search}
                        onChange={this.onSearchChange}
                      />

                      <input
                        type="date"
                        className="form-control w-auto"
                        value={this.state.fromDate}
                        onChange={this.onFromDateChange}
                      />

                      <input
                        type="date"
                        className="form-control w-auto"
                        value={this.state.toDate}
                        onChange={this.onToDateChange}
                      />

                      <button className="btn btn-success" onClick={this.downloadCSV}>
                        Download
                      </button>
                    </div>


                      <div className="container">
                        {/* branch list */}
                        {this.state.loading ? (
                          <h1 className="text-center">Loading...</h1>
                        ) : this.state.filteredList.length ? (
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
                                    <th>SalesPerson</th>
                                    <th>Details </th>
                                    <th>Branch</th>
                                    <th>Incentive</th>
                                    <th>Amount</th>
                                    <th></th>
                                    <th></th>
                                  </thead>
                                  {this.state.filteredList.map((data, index) => {
                                    if (!data) return null;


                                    return (
                                      <tbody key={index}>
                                        <tr>
                                          <td></td>
                                          <td>{new Date(data.date).toISOString().slice(0, 10)}</td>
                                          <td>{data.sales_person}</td>
                                          <td style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}>
                                            {data.product_name}
                                            </td>
                                          <td>{data.branch}</td>
                                          <td>{data.incentive_value}</td>
                                          <td>{data.selling_value}</td>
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
