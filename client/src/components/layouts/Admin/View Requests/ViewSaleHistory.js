import React, { Component } from "react";
import { Consumer } from "../../../../context";
import { Redirect } from "react-router-dom";
import axios from "axios";
import { Spring } from "react-spring/renderprops";
import "../../../../assets/add-emp/addEmp.css";
import AdminSidePanel from "../AdminSidePanel";
import toast from "toasted-notes";
import "toasted-notes/src/styles.css";
//import Select from "react-select";

class ViewSaleHistory extends Component {
  constructor() {
    super();
    this.state = {
      saleHistoryList: [],
      // error
      error: "",
    };
  }

  componentDidMount = async () => {
    const token = localStorage.getItem("auth-token");
    const tokenRes = await axios.post(
      process.env.REACT_APP_API_URL + "/api/admin/tokenIsValid",
      null,
      {
        headers: { "x-auth-token": token },
      }
    );
    if (tokenRes.data) {
      //logged in
      const adminRes = await axios.get(
        process.env.REACT_APP_API_URL + "/api/admin",
        {
          headers: { "x-auth-token": token },
        }
      );
      console.log("admin profile: ", adminRes.data.user);

      this.setState({
        admin: adminRes.data.user,
        branch: adminRes.data.user.name,
      });
    }
    const saleId = this.props.match.params.id;
    this.setState({ sale_id: saleId });
    const salesData = await axios.get(
      process.env.REACT_APP_API_URL + `/api/admin/getSaleHistoryData/${saleId}`
    );
    console.log("getSaleHistoryData", salesData.data);
    this.setState({
      saleHistoryList: salesData.data,
    });
  };

  onCancel = (e) => {
    e.preventDefault();
    this.props.history.push("/viewSales/" + this.state.type);
  };

  
  onGetDate = (date) => {
    const d = new Date(date);
    let returnDate = d.toLocaleDateString("en-GB");
    return returnDate;
  };

  render() {
    return (
      <Consumer>
        {(value) => {
          let { user, dispatch, token } = value;
          if (token === undefined) token = "";

          if (token) {
            if (user.role !== "admin" && user.role !== "branch")
              return <Redirect to="/" />;
            return (
              <Spring
                // from={{ opacity: 0 }}
                // to={{ opacity: 1 }}
                // config={{ duration: 300 }}

                from={{
                  transform: "translate3d(1000px,0,0) ",
                }}
                to={{
                  transform: "translate3d(0px,0,0) ",
                }}
                config={{ friction: 20 }}
              >
                {(props) => (
                  <>
                    <div className="row m-0">

                      {/* right part */}
                      <div
                        className="col"
                        style={{
                          //display: "flex ",
                          flexDirection: "row",
                          justifyContent: "center",
                        }}
                      >
                        <div style={props}>
                          {this.state.error ? (
                            <div className="alert alert-danger my-3">
                              {this.state.error}
                            </div>
                          ) : null}
                          <h3 className="">Sales Edit History</h3>
                          <hr />

                          <table className="table table-striped">
                            <tr>
                              <th>Name</th>
                              <th>Phone</th>
                              <th>Address</th>
                              <th>Brand Details </th>
                              <th>Payment Type</th>
                              <th>Selling Value</th>
                              <th>Date Of Sale</th>
                              <th>Sales Person</th>
                              <th>Invoice Id</th>
                              <th>Updated At</th>
                            </tr>
                            {this.state.saleHistoryList && this.state.saleHistoryList.length > 0 &&
                            this.state.saleHistoryList.map((data, index) => (
                              <tr>
                                <td>{data.name}</td>
                                <td>{data.phone}</td>
                                <td>{data.address}</td>
                                <td>
                                  {data.product_list[0]?.selectionOption?.label}
                                </td>
                                <td>{data.payment_type}</td>
                                <td>{data.product_list[0].selling_value}</td>
                                <td>{this.onGetDate(data.dos)}</td>
                                <td>{data?.sales_person}</td>
                                <td>{data?.invoice_id}</td>
                                <td>{this.onGetDate(data.created_at)}</td>
                              </tr>
                            ))}
                          </table>
                          <input
                            onClick={this.onCancel}
                            type="button"
                            value="Back"
                            className="btn btn-primary"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </Spring>
            );
          } else {
            return <Redirect to="/login" />;
          }
        }}
      </Consumer>
    );
  }
}

export default ViewSaleHistory;
