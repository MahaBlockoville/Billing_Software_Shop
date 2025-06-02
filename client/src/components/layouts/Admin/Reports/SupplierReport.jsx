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

export default class SupplierReport extends Component {
  constructor() {
    super();

    this.state = {
        incentiveList: [],
        filteredList: [],
        filteredAllList: [],
        loading: true,
        total_revenue: "",
        total_expense: "",
        search: "",
        fromDate: "",
        toDate: "",
        totalPages: 1,
        page: 1,
        limit: 10, // adjust as needed      
      };      
  }

  componentDidMount() {
    this.fetchData();
  }
  fetchData = async () => {
    const { search, fromDate, toDate, page, limit } = this.state;
  
    this.setState({ loading: true });
  
    try {
      const res = await api.get(
        `${process.env.REACT_APP_API_URL}/api/supplier/supplierReport`,
        {
          params: {
            search,
            fromDate,
            toDate,
            page,
            limit
          }
        }
      );

      const supplier_res = await api.get(
        `${process.env.REACT_APP_API_URL}/api/supplier/supplierReportWithoutPagination`,
        {
          params: {
            search,
            fromDate,
            toDate
          }
        }
      );
  
      this.setState({
        filteredAllList: supplier_res.data.data,
        totalPages: res.data.totalPages,
        incentiveList: res.data.data,
        filteredList: res.data.data,
        loading: false
      });
    } catch (error) {
      console.error("Error fetching data", error);
      this.setState({ loading: false });
    }
  };
  
  onSearchChange = (e) => {
    this.setState({ search: e.target.value, page: 1 }, this.fetchData);
  };
  
  onDateChange = (e) => {
    this.setState({ [e.target.name]: e.target.value, page: 1 }, this.fetchData);
  };
    
  handlePageChange = (direction) => {
    const newPage = this.state.page + direction;
    if (newPage > 0) {
      this.setState({ page: newPage }, this.fetchData);
    }
  };

  
  renderPagination() {
    const { page, totalPages } = this.state;
    return (
      <div>
        <button
          className="btn btn-primary"
          onClick={() => this.handlePageChange(page - 1)}
          disabled={page === 1}
        >
          Prev
        </button>
        <span>
          {" "}
          Page {page} of {totalPages}{" "}
        </span>
        <button
          className="btn btn-primary"
          onClick={() => this.handlePageChange(page + 1)}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    );
  }
  
  downloadCSV = () => {
    const headers = [
      "Date", "Supplier", "Product", "Model", "IMEI", "Purchase Value", "Selling Value", "GST %"
    ];
  
    const rows = [];
  
    this.state.filteredAllList.forEach(group => {
      group.items.forEach(item => {
        rows.push([
          item.data,
          group._id.supplier,
          item.product_name,
          item.model,
          item.imei_number,
          item.purchase_value,
          item.selling_value,
          item.gst_percentage
        ]);
      });
    });
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
  
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "supplier_report.csv");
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
                    <h4>Supplier Report</h4>

                    <div className="d-flex justify-content-between align-items-center my-3">
  <input
    type="date"
    name="fromDate"
    value={this.state.fromDate}
    onChange={this.onDateChange}
    className="form-control w-25 mr-2"
  />
  <input
    type="date"
    name="toDate"
    value={this.state.toDate}
    onChange={this.onDateChange}
    className="form-control w-25 mr-2"
  />
  <input
    type="text"
    className="form-control w-25 mr-2"
    placeholder="Search by product, model or IMEI"
    value={this.state.search}
    onChange={this.onSearchChange}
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
                                style={{ padding: "0.5rem", fontSize: '12px' }}
                              >
                                <table className="inputTable searchable sortable">
  <thead>
    <tr>
      <th></th>
      <th>Date</th>
      <th>Supplier Name</th>
      <th>Details</th>
      <th>Model</th>
      <th>IMEI</th>
      <th>Purchase Value</th>
      <th>Selling Value</th>
      <th>GST %</th>
    </tr>
  </thead>

  {this.state.filteredList.map((group, groupIndex) => {
    return (
      <tbody key={groupIndex}>
        {/* Group Header Row */}
        <tr style={{ backgroundColor: "#f0f0f0", fontWeight: "bold" }}>
          <td colSpan="9">
            Date: {group._id.doi} | Supplier: {group._id.supplier} | Total Items: {group.totalItems}
          </td>
        </tr>

        {/* Item Rows */}
        {group.items.map((item, itemIndex) => (
          <tr key={itemIndex}>
            <td></td>
            <td>{item.data}</td>
            <td>{group._id.supplier}</td>
            <td>{item.product_name}</td>
            <td style={{ whiteSpace: 'normal', wordWrap: 'break-word' }}>
            {item.model}</td>
            <td>{item.imei_number}</td>
            <td>{item.purchase_value}</td>
            <td>{item.selling_value}</td>
            <td>{item.gst_percentage}</td>
          </tr>
        ))}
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
                      <div className="right">{this.renderPagination()}</div>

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
