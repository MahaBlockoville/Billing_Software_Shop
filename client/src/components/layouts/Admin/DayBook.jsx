import React, { Component } from "react";
import { Redirect } from "react-router-dom";
import { Consumer } from "../../../context";
import AdminSidePanel from "./AdminSidePanel";
import { Spring } from "react-spring/renderprops";
import noEmp from "../../../assets/images/noEmp.png";
import "toasted-notes/src/styles.css";
import { createHashHistory } from "history";
import api from "../../../api";
export const history = createHashHistory();

//import "../../../assets/add-category/addCategory.css";

export default class DayBook extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      loading: true,
    };
  }

  componentDidMount = async () => {    
    const itemList = await api.get(
      process.env.REACT_APP_API_URL + "/api/admin/getDayBook"
    );
    console.log("List: ", itemList);
    this.setState({
      itemList: itemList.data,
      loading: false,
    });
  };

  // to filter data according to search criteria
  onFilter = (itemList) => {
    this.setState({ itemList });
  };

  render() {
    return (
      <Consumer>
        {(value) => {
          let { user } = value;

          const token = localStorage.getItem("auth-token");

          if (!token) return <Redirect to="/login" />;
          if (user && (user.role !== "admin"  && user.role !== 'branch'))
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
                    <div className="col " style={props}>
                      <h3>Day Book</h3>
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
                                    <th>Brand Details</th>
                                    <th>Branch</th>
                                    <th>IMEI Number</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Type</th>
                                    <th>Date</th>
                                    <th></th>
                                    <th></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {this.state.itemList.map((data, index) => {
                                    const isSale = Array.isArray(data.product_list);
                                    const brandLabel = isSale
                                      ? data.product_list[0]?.selectionOption?.label
                                      : `${data.product?.name || ""} ${data.product?.model || ""} ${data.product?.color || ""}`;
                      
                                    const imei = isSale
                                      ? data.product_list[0]?.imei_number
                                      : data.imei_number;
                      
                                    const category = isSale
                                      ? data.product_list[0]?.category
                                      : data.product?.category?.name;
                      
                                    const amount = isSale ? (data.product_list[0]?.selling_value - data.product_list[0]?.discount) : data.selling_value;
                      
                                    const branch = isSale ? data.product_list[0]?.branch : data.branch;
                      
                                    const date = data.doi || data.dos;
                      
                                    return (
                                      <tr key={index}>
                                        <td style={{ wordWrap: 'break-word', whiteSpace: 'normal', maxWidth: '400px' }}>  
                                          {brandLabel}  
                                        </td>  
                                        <td>{branch}</td>
                                        <td>{imei}</td>
                                        <td>{category}</td>
                                        <td>{amount}</td>
                                        <td>{data.type}</td>
                                        <td>{date}</td>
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
