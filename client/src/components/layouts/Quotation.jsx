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
import axios from "axios";
import Select from "react-select";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
export const history = createHashHistory();

//import "../../../assets/add-category/addCategory.css";

export default class QuotationList extends Component {
  constructor() {
    super();

    this.state = {
      itemList: [],
      addQuotationModal: false,
      loading: true,
      selectionOption: {},
      options: [],
      inwardList: [],
      branch: "",
      doq: new Date().toISOString().split("T")[0],
      name: "",
      email: "",
      address: "",
      phone: "",
      productList: [
        {
          is_gift: false,
          selectionOption: {},
          imei_number: "",
          inward_id: "",
          category: "",
          branch: "",
          selling_value: "",
          gst_percentage: "",
          gst_number: "",
          discount: 0,
        },
      ],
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
    const stock = ["firstPurchase", "secondPurchase"];
    const token = localStorage.getItem("auth-token");
    let inwardList = [];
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
    if (adminRes.data.user && adminRes.data.user.role === "branch") {
      inwardList = await api.get(
        process.env.REACT_APP_API_URL +
          "/api/inward/getInWardList?stock=" +
          stock +
          "&branch=" +
          adminRes.data.user.name
      );
      console.log("inwardList", inwardList);
      const options = [];
      inwardList.data.length > 0 &&
        inwardList.data.map(async (data) => {
          options.push({
            value: data.imei_number,
            label:
              data.product.name +
              " - " +
              data.product.model +
              " - " +
              data.product.variant +
              " - " +
              data.product.color +
              "-" +
              data.imei_number,
          });
        });
      this.setState({
        inwardList: inwardList.data,
        branch: adminRes.data.user.name,
        options: options,
      });
    } else {
      inwardList = await api.get(
        process.env.REACT_APP_API_URL +
          "/api/inward/getInWardList?stock=" +
          stock
      );
      const options = [];
      inwardList.data.length > 0 &&
        inwardList.data.map(async (data) => {
          options.push({
            value: data.imei_number,
            label:
              data.product.name +
              " - " +
              data.product.model +
              " - " +
              data.product.variant +
              " - " +
              data.product.color +
              "-" +
              data.imei_number,
          });
        });
      this.setState({
        inwardList: inwardList.data,
        options: options,
      });
    }
  };

  onBranchSelect = (branch) => this.setState({ branch });

  onNumberSelect = (imei_number) => {
    const currentInward = this.state.inwardList.filter(
      (inward) => inward.imei_number === imei_number
    );
    console.log(currentInward);
    this.setState({
      selectionOption: {
        value: imei_number,
        label:
          currentInward[0].product.name +
          " - " +
          currentInward[0].product.model +
          " - " +
          currentInward[0].product.variant +
          " - " +
          currentInward[0].product?.color +
          "-" +
          imei_number,
      },
      imei_number,
      inward_id: currentInward[0]._id,
      category: currentInward[0].product.category.name,
      branch: currentInward[0].branch,
      selling_value: currentInward[0].selling_value,
      gst_percentage: currentInward[0].gst_percentage,
    });
  };

  handleList = (index, field, value) => {
    const updatedExtras = [...this.state.productList];
    if (field === "imei_number") {
      const currentInward = this.state.inwardList.filter(
        (inward) => inward.imei_number === value
      );
      console.log(currentInward);
      updatedExtras[index][field] = value;
      updatedExtras[index]["inward_id"] = currentInward[0]._id;
      updatedExtras[index]["category"] = currentInward[0].product.category.name;
      updatedExtras[index]["branch"] = currentInward[0].branch;
      updatedExtras[index]["is_gift"] = false;
      updatedExtras[index]["selling_value"] = currentInward[0].selling_value;
      updatedExtras[index]["gst_percentage"] = currentInward[0].gst_percentage;
      updatedExtras[index]["selectionOption"] = {
        value: value,
        label:
          currentInward[0].product.name +
          " - " +
          currentInward[0].product.model +
          " - " +
          currentInward[0].product.variant +
          " - " +
          currentInward[0].product?.color +
          "-" +
          value,
      };
    } else {
      updatedExtras[index][field] = value;
    }
    this.setState({
      productList: updatedExtras,
    });
  };

  addList = (e) => {
    e.preventDefault();
    const updatedExtras = [
      ...this.state.productList,
      {
        is_gift: false,
        selectionOption: {},
        imei_number: "",
        inward_id: "",
        category: "",
        branch: "",
        selling_value: "",
        gst_percentage: "",
        gst_number: "",
        discount: 0,
      },
    ];
    this.setState({
      productList: updatedExtras,
    });
  };
  removeList = (i) => {
    const temp = [...this.state.productList];
    temp.splice(i, 1);
    this.setState({
      productList: temp,
    });
  };
  // to filter data according to search criteria
  onFilter = (itemList) => {
    this.setState({ itemList });
  };

  openAddQuotationModal = () => {
    this.setState({
      addQuotationModal: true,
      name: "",
      phone: "",
      address: "",
      email: "",
      doq: moment().format("YYYY-MM-DD"),
      productList: [
        {
          is_gift: false,
          selectionOption: {},
          imei_number: "",
          inward_id: "",
          category: "",
          branch: "",
          selling_value: "",
          gst_percentage: "",
          gst_number: "",
          discount: 0,
        },
      ],
    });
  };

  onChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  closeAddQuotationModal = () => {
    this.setState({ addQuotationModal: false, editMode: false });
  };

  handleAddQuotationChange = (e) => {
    const { name, value } = e.target;
    this.setState((prevState) => ({
      newQuotation: {
        ...prevState.newQuotation,
        [name]: value,
      },
    }));
  };

  renderAddQuotationModal() {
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
              <h5 className="modal-title">Add Quotation Entry</h5>
              <button
                type="button"
                className="close"
                onClick={this.closeAddQuotationModal}
              >
                <span>&times;</span>
              </button>
            </div>
            <div
              className="modal-body"
              style={{
                maxHeight: "calc(100vh - 200px)", // Adjust this value as needed
                overflowY: "auto",
              }}
            >
              <h3 className="">Quotation</h3>
              <hr />
              <div className="row">
                <div className="col">
                  {/* name */}
                  <label htmlFor="name">Customer Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Name"
                    onChange={this.onChange}
                    required
                  />
                </div>
                <div className="col">
                  {/* model */}
                  <label htmlFor="model">Address</label>
                  <input
                    type="text"
                    name="address"
                    className="form-control mb-3 "
                    placeholder="Address"
                    onChange={this.onChange}
                    required
                  />
                </div>
                <div className="col">
                  {/* model */}
                  <label htmlFor="model">Phone</label>
                  <input
                    type="number"
                    name="phone"
                    className="form-control mb-3 "
                    placeholder="Phone Number"
                    onChange={this.onChange}
                    required
                  />
                </div>
                <div className="col">
                  {/* phone no */}
                  <label htmlFor="variant">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control mb-3 "
                    placeholder="Email"
                    onChange={this.onChange}
                  />
                </div>
              </div>
              <div className="row">
                {/* team */}
                <div className="col">
                  <label>GST Number</label>
                  <input
                    type="text"
                    name="gst_number"
                    value={this.state.gst_number}
                    className="form-control mb-3 "
                    placeholder="Type value"
                    onChange={(e) => this.onChange(e)}
                  />
                </div>
                <div className="col">
                  {/* dos */}
                  <label htmlFor="doj">Date Of Quotation</label>
                  <input
                    type="date"
                    name="doq"
                    value={this.state.doq}
                    className="form-control mb-3 "
                    placeholder="doq"
                    onChange={this.onChange}
                    required
                  />
                </div>

                {/* role */}
              </div>
              <div className="locations">
                {this.state.productList &&
                  Array.isArray(this.state.productList) &&
                  this.state.productList.map((data, i) => (
                    <div className="my-2 mt-md-4" key={i}>
                      <div className="row">
                        <div className="col">
                          <label htmlFor="team">IMEI/Serial Number</label>
                          <Select
                            value={data.selectionOption}
                            options={this.state.options}
                            onChange={(e) =>
                              this.handleList(i, "imei_number", e.value)
                            }
                          />
                        </div>

                        <div className="col">
                          <label htmlFor="team">Branch</label>
                          <input
                            type="text"
                            name="branch"
                            className="form-control mb-3 "
                            value={data.branch}
                            placeholder="Branch"
                            readOnly={true}
                          />
                        </div>
                        <div className="col">
                          <label>Amount</label>
                          <input
                            type="number"
                            name="selling_value"
                            value={data.selling_value}
                            className="form-control mb-3 "
                            placeholder="Type value"
                            readOnly={true}
                            required
                          />
                        </div>
                        <div className="col">
                          <label>Discount</label>
                          <input
                            type="number"
                            name="discount"
                            value={data.discount}
                            className="form-control mb-3 "
                            placeholder="Type discount"
                            onChange={(e) => {
                              const updatedExtras = [...this.state.productList];
                              updatedExtras[i]["discount"] = e.target.value;
                              this.setState({
                                productList: updatedExtras,
                              });
                              console.log(
                                updatedExtras,
                                e.target.value,
                                "updatedExtras"
                              );
                            }}
                            required
                          />
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-3">
                          <label>GST Percentage</label>
                          <input
                            type="number"
                            value={data.gst_percentage}
                            name="gst_percentage"
                            className="form-control mb-3 "
                            placeholder="Type value"
                            readOnly={true}
                          />
                        </div>
                      </div>
                      {i > 0 && (
                        <div
                          className="ms-2 d-flex justify-content-center align-items-center"
                          style={{ marginLeft: "100px", marginTop: "-53px" }}
                        >
                          <input
                            onClick={() => this.removeList(i)}
                            type="button"
                            value="Remove"
                            className="btn btn-primary"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                <input
                  onClick={(e) => this.addList(e)}
                  type="button"
                  value="Add"
                  className="btn btn-primary mt-4"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={this.closeAddQuotationModal}
              >
                Close
              </button>
              <button
                className="btn btn-success"
                disabled={this.state.disabled}
                onClick={this.handleAddQuotationSubmit}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  handleAddQuotationSubmit = async () => {
    const { name, phone, email, address, productList, doq } = this.state;
    const payload = {
      name: name,
      email: email,
      phone: phone,
      address: address,
      doq: doq,
      productList: productList,
    };

    try {
      await api.post(
        `${process.env.REACT_APP_API_URL}/api/quotation/addQuotation`,
        {
          ...payload,
        }
      );
      this.closeAddQuotationModal();
      const itemList = await api.get(
        process.env.REACT_APP_API_URL + "/api/quotation/getQuotationList"
      );
      console.log("List: ", itemList);
      this.setState({
        itemList: itemList.data.data,
        loading: false,
      });
    } catch (err) {
      console.error("Error adding ledger entry:", err);
    }
  };

  handleDeleteQuotation = async (quotationId) => {
    if (
      window.confirm("Are you sure you want to delete this quotation entry?")
    ) {
      await api.delete(
        `${process.env.REACT_APP_API_URL}/api/quotation/deleteQuotation/${quotationId}`
      );
      const itemList = await api.get(
        process.env.REACT_APP_API_URL + "/api/quotation/getQuotationList"
      );
      console.log("List: ", itemList);
      this.setState({
        itemList: itemList.data.data,
        loading: false,
      });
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
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h3 className="m-0">Quotation</h3>
                      <div>
                        <button
                          className="btn btn-primary me-2"
                          onClick={this.openAddQuotationModal}
                          title="Add Quotation"
                        >
                          <i className="fas fa-user-plus" style={{ fontSize: "18px" }} />
                        </button>
                        <br/>
                        <br/>
                        <button className="btn btn-primary" onClick={this.downloadCSV}>
                          Download
                        </button>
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
                                    <th>Amount</th>
                                    <th></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {this.state.itemList.map((data, index) => {
                                    const brandLabel =
                                      data.product_list?.selectionOption?.label;
                                    const branch = data.product_list?.branch;
                                    const date = data.doq;
                                    return (
                                      <tr key={index}>
                                        <td>{date}</td>
                                        <td
                                          style={{
                                            wordWrap: "break-word",
                                            whiteSpace: "normal",
                                            maxWidth: "400px",
                                          }}
                                        >
                                          {brandLabel}
                                        </td>
                                        <td>{branch}</td>
                                        <td>
                                          {data.product_list?.selling_value -
                                            data.product_list?.discount}
                                        </td>
                                        <td>
                                          <Link
                                            to={`/quotationBill/${data._id}`}
                                            style={{
                                              textDecoration: "none",
                                              display: "flex",
                                              justifyContent: "center",
                                            }}
                                          >
                                            <i className="fa fa-money"></i>
                                          </Link>
                                        </td>
                                        <td>
                                          <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() =>
                                              this.handleDeleteQuotation(
                                                data._id
                                              )
                                            }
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
                    {this.state.addQuotationModal &&
                      this.renderAddQuotationModal()}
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
