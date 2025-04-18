import axios from "axios";
import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import toast from "toasted-notes";
import "toasted-notes/src/styles.css";
import { createHashHistory } from 'history'
import api from "../../../api";
export const history = createHashHistory()

//import "../../../assets/add-supplier/addSupplier.css";


export default class ViewSupplier extends Component {
  constructor() {
    super();

    this.state = {
      supplierList: [],
      loading: true,
    };
  }

  componentDidMount = async () => {
    const supplierList = await api.get(process.env.REACT_APP_API_URL +"/api/supplier/getSupplierList");
    console.log("List: ", supplierList.data);
    this.setState({
      supplierList: supplierList.data,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (supplierList) => {
    this.setState({ supplierList });
  };

  onClickAdd = (e) => {
    e.preventDefault();
    history.push('/addSupplier');
  }

  onClickDelete = async (e, supplier_id) => {
    e.preventDefault();
    try {
      const deletedSupplier = await axios.delete(process.env.REACT_APP_API_URL +"/api/supplier/deleteSupplier/"+ supplier_id);
      toast.notify("Deleted new supplier", {
        position: "top-right",
      });
      const supplierList = await api.get(process.env.REACT_APP_API_URL +"/api/supplier/getSupplierList");
      this.setState({ supplierList: supplierList.data });
      console.log("deleted supplier successfully: ", deletedSupplier.data);
      this.props.history.push(`/viewSupplier`);
    } catch (err) {
      console.log("Error", e);
    }
  };

  onCancel = (e) => {
    e.preventDefault();
    this.props.history.push('/viewInWards');
  }

  downloadCSV = () => {
    const headers = ["Date", "Name", "Contact Person", "Contact Number", "Gst Number", "Address"];
    const rows = this.state.supplierList.map((data) => [
      new Date(data.created_at).toISOString().slice(0, 10),
      data.company_name,
      data.contact_person,
      data.contact_number,
      data.gst_number,
      data.address,
    ]);
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
  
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
                    <div className="col " style={props}>
                    <div className="row">
                    <div className="container mt-3">
                    <h3>Suppliers</h3>
                    <div className="row mt-3 px-3">
                      <button className="btn btn-primary pull-right" style={{marginLeft: '800px'}} onClick={this.onClickAdd}>
                          <i
                            className="fas fa-user-plus p-2"
                            style={{ cursor: "pointer", fontSize: "20px" }}
                          ></i>
                          Create
                      </button>
                      </div>
                      </div>
                    </div>
                    <button className="btn btn-success mb-3" onClick={this.downloadCSV}>
                      Download
                    </button>


                      <hr />

                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.supplierList.length ? (
                        <div className="container">
                          <div
                            className="row"
                            style={{
                              display: "flex",
                            }}
                          >
        <div className="table table-striped sortable">
         <table className="inputTable searchable sortable">
           <thead>
            <th>Supplier Name</th>
            <th>Contact Person</th>
            <th>Contact Number</th>
            <th>Gst Number</th>
            <th>Address</th>
            <th></th>
            <th></th>

           </thead>
        {this.state.supplierList.map((data, index) => (
          <tbody>
               <td>{data.company_name}</td>
               <td>{data.contact_person}</td>
               <td>{data.contact_number}</td>
               <td>{data.gst_number}</td>
               <td>{data.address}</td>
               <td>
                 <Link
                    to={`/editSupplier/${data._id}`}
                    style={{
                      textDecoration: "none",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <i className="fa fa-edit"></i>
                  </Link>
               </td>
               <td>
                 <Link
                    onClick={(e) => {
                      this.onClickDelete(e, data._id)
                    }}
                    to='viewSupplier'
                    style={{
                      textDecoration: "none",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <i className="fa fa-trash"></i>
                  </Link>
               </td>
            </tbody>
           ))}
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
                          <h1 className="mt-4">No Supplier found...</h1>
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
