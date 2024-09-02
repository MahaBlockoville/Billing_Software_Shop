import React, { Component } from "react";
import { Consumer } from "../../context";
import { Redirect } from "react-router-dom";
import axios from "axios";
import { Spring } from "react-spring/renderprops";
import "../../assets/add-emp/addEmp.css";
import AdminSidePanel from "./Admin/AdminSidePanel";
import toast from "toasted-notes";
import "toasted-notes/src/styles.css";
import Select from "react-select";

class AddSaleProcut extends Component {
  constructor() {
    super();
    this.state = {
      payment_types: [{ name: "Cash" }, { name: "EMI" }, {name: "Other"}],
      payment_type: "Select...",
      disabled: false,
      name: "",
      imeiNumberList: [],
      imei_number: "",
      phone: "",
      address: "",
      email: "",
      selling_value: "",
      tenure: "",
      dos: "",
      gst_number: "",
      gst_percentage: "",
      branch: "",
      branchList: [],
      inwardList: [],
      sales_person: "",
      empList: [],
      selectionOption: {},
      options: [],
      productOptions: [],
      finance_name: "",
      order_no: "",
      is_same: false,
      shipping_address: "",
      shipping_name: "",
      shipping_email: "",
      shipping_phone: "",
      salesCount: "",
      productList: [
      ],
      product: '',
      quantity: 0,
      productCount: '',
      // error
      error: "",
    };
  }

  componentDidMount = async () => {
    const type = this.props.match.params.type;
    this.setState({ type: type });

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
      });
      const stock = ["firstPurchase", "secondPurchase"];
      let inwardList = [];
      if (adminRes.data.user && adminRes.data.user.role === "branch") {
        inwardList = await axios.get(
          process.env.REACT_APP_API_URL +
            "/api/admin/getInWardList?stock=" +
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
        inwardList = await axios.get(
          process.env.REACT_APP_API_URL +
            "/api/admin/getInWardList?stock=" +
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
    }

    const branchList = await axios.get(
      process.env.REACT_APP_API_URL + "/api/admin/getBranchList"
    );
    const imeiNumberList = this.state.imeiNumberList;
    const salesCount = await axios.get(
      process.env.REACT_APP_API_URL + `/api/admin/getSaleCount`
    );

    const empList = await axios.get(
      process.env.REACT_APP_API_URL + "/api/admin/getEmpList"
    );


    const productList = await axios.get(
        process.env.REACT_APP_API_URL + "/api/admin/getProductList"
      );
      const productOptions = [];
      productList.data.map(async (data) => {
        productOptions.push({
          value: data._id,
          label:
            data.name +
            " - " +
            data.model +
            " - " +
            data.variant +
            " - " +
            data.color,
        });
      });

    this.setState({
      imeiNumberList: imeiNumberList,
      branchList: branchList.data,
      empList: empList.data,
      salesCount: salesCount.data,
      productList: productList.data,
      productOptions: productOptions,
    });
  };
  onBranchSelect = (branch) => this.setState({ branch });
  onEmpSelect = (sales_person) => this.setState({ sales_person });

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

  onPaymentSelect = (payment_type) => this.setState({ payment_type });

  onSubmit = async (dispatch, e) => {
    e.preventDefault();
    let {
      product, 
      quantity,
      name,
      phone,
      address,
      email,
      selling_value,
      tenure,
      branch,
      payment_type,
      dos,
      gst_number,
      gst_percentage,
      type,
      sales_person,
      finance_name,
      order_no,
      shipping_address,
      shipping_name,
      shipping_email,
      shipping_phone,
      salesCount,
    } = this.state;

    // disable signup btn
    this.setState({
      disabled: true,
    });
    try {
      if(payment_type !== 'Select...') {
        const newUser = await axios.post(
          process.env.REACT_APP_API_URL + "/api/admin/addSaleProcut",
          {
            product, 
            quantity,
            name,
            phone,
            address,
            email,            
            selling_value,
            tenure,
            branch,
            payment_type,
            dos,
            gst_number,
            gst_percentage,
            type,
            sales_person,
            salesCount,
            finance_name,
            order_no,
            shipping_address,
            shipping_name,
            shipping_email,
            shipping_phone,
          }
        );
        toast.notify("Added new item", {
          position: "top-right",
        });
        console.log("created acc successfully: ", newUser.data);
        this.props.history.push(`/viewSales/${type}`);
      }else {
        this.setState({ error: "Payment type is required" });
      }
    } catch (err) {
      // enable signup btn
      this.setState({
        disabled: false,
      });

      console.log("ERROR: ", err.response.data.msg);
      this.setState({ error: err.response.data.msg });
    }
  };

  onChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  onCancel = (e) => {
    e.preventDefault();
    this.props.history.push("/viewSales/" + this.state.type);
  };

  onProductSelect = async (product_id) => {
    const currentProduct = this.state.productList.filter(
      (product) => product_id === product._id
    );
    console.log(
      currentProduct,
      "currentProduct",
      this.state.productList,
      product_id
    );


    const productCount = await axios.get(process.env.REACT_APP_API_URL + "/api/admin/saleProductCount/" + currentProduct[0].name + "/" + currentProduct[0].model);
    console.log(productCount, 'productCount');


    this.setState({
      productCount: productCount.data,
      product: product_id,
      name: currentProduct[0].name,
      model: currentProduct[0].model,
      variant: currentProduct[0].variant,
      color: currentProduct[0].color,
      purchase_value: currentProduct[0].purchase_value,
      initial_purchase_value: currentProduct[0].purchase_value,
      initial_selling_value: currentProduct[0].selling_value,
      selling_value: currentProduct[0].selling_value,
      category: currentProduct[0].category.name,
      selectionOption: {
        value: product_id,
        label:
          currentProduct[0].name +
          " - " +
          currentProduct[0].model +
          " - " +
          currentProduct[0].variant +
          " - " +
          currentProduct[0].color,
      },
    });
  };


  onQuantityChange = (e) => {
    console.log(`onQuantityChange`, e.target.value);
    if(e.target.value === '') {
      this.setState({
        purchase_value: this.state.initial_purchase_value,
        selling_value: this.state.initial_selling_value,
      });
    } else {
      
      this.setState({ 
        [e.target.name]: e.target.value,
        purchase_value: this.state.initial_purchase_value * e.target.value,
        selling_value: this.state.initial_selling_value * e.target.value,
      });
    }
  }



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
                      {/* left part */}
                      <div className="col-2  p-0 leftPart">
                        <AdminSidePanel />
                      </div>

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

                          <form
                            className="addEmpForm"
                            onSubmit={this.onSubmit.bind(this, dispatch)}
                          >
                            <h3 className="">Procut Sales</h3>
                            <hr />
                            <div className="row">
                              <div className="col">
                                <label className="product">Product</label>
                                <Select
                                  value={this.state.selectionOption}
                                  options={this.state.productOptions}
                                  onChange={(e) =>
                                    this.onProductSelect(e.value)
                                  }
                                />
                                <label className="product">Total Product Count : {this.state.productCount}</label>
                                <br/>
                                <label className="product">Remaining Product Count : {parseInt(this.state.productCount) - parseInt(this.state.quantity)}</label>
                              </div>
                              <div className="col">
                                  {/* email */}
                                  <label htmlFor="quantity">
                                  Quantity
                                  </label>
                                  <input
                                    type="number"
                                    name="quantity"
                                    className="form-control mb-3 "
                                    placeholder="Quantity"
                                    onBlur={this.onQuantityChange}
                                    required
                                  />
                                </div>
                                <div className="col">
                                  {/* email */}
                                  <label htmlFor="quantity">
                                  Selling Value
                                  </label>
                                  <input
                                    type="number"
                                    name="selling_value"
                                    className="form-control mb-3 "
                                    placeholder="Selling Value"
                                    value={this.state.selling_value}
                                    required
                                  />
                                </div>
                            </div>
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
                                onChange={(e) =>
                                  this.onChange(e)
                                }
                              />
                            </div>
                              <div className="col">
                                <label htmlFor="team">Sales Person</label>
                                <select
                                  className="form-control"
                                  value={this.state.sales_person}
                                  onChange={(e) =>
                                    this.onEmpSelect(e.target.value)
                                  }
                                >
                                  <option>Select</option>
                                  {this.state.empList.map((data) => (
                                    <option value={data.name}>
                                      {data.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="col">
                                {/* dos */}
                                <label htmlFor="doj">Date Of Sale</label>
                                <input
                                  type="date"
                                  name="dos"
                                  className="form-control mb-3 "
                                  placeholder="dos"
                                  onChange={this.onChange}
                                  required
                                />
                              </div>

                              {/* role */}
                            </div>
                            <div className="row">
                              <div className="col">
                                <label htmlFor="team">Payment Type</label>
                                <select
                                  className="form-control"
                                  onChange={(e) =>
                                    this.onPaymentSelect(e.target.value)
                                  }
                                >
                                  <option>Select</option>
                                  {this.state.payment_types.map((data) => (
                                    <option value={data.name}>
                                      {data.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              {this.state.payment_type === "EMI" && (
                                <>
                                  <div className="col">
                                    <label>Finance Name</label>
                                    <input
                                      type="text"
                                      name="finance_name"
                                      className="form-control mb-3 "
                                      placeholder="Type value"
                                      onChange={this.onChange}
                                    />
                                  </div>
                                  <div className="col">
                                    <label>Order No</label>
                                    <input
                                      type="text"
                                      name="order_no"
                                      className="form-control mb-3 "
                                      placeholder="Type value"
                                      onChange={this.onChange}
                                    />
                                  </div>
                                  <div className="col">
                                    <label htmlFor="doj">Initial Amount</label>
                                    <input
                                      type="number"
                                      name="tenure"
                                      className="form-control mb-3 "
                                      placeholder="Type value"
                                      onChange={this.onChange}
                                      required
                                    />
                                  </div>
                                </>
                              )}
                              {this.state.payment_type === "Other" && (
                                <>
                                  <div className="col">
                                    <label></label>
                                    <input
                                      type="text"
                                      name="finance_name"
                                      className="form-control mb-3 "
                                      placeholder="Type here..."
                                      onChange={this.onChange}
                                    />
                                  </div>
                                  <div className="col">
                                  <label></label>
                                    <input
                                      type="text"
                                      name="order_no"
                                      className="form-control mb-3 "
                                      placeholder="Type here..."
                                      onChange={this.onChange}
                                    />
                                  </div>
                                  <div className="col">
                                    <label htmlFor="doj">Initial Amount</label>
                                    <input
                                      type="number"
                                      name="tenure"
                                      className="form-control mb-3 "
                                      placeholder="Type value"
                                      onChange={this.onChange}
                                      required
                                    />
                                  </div>
                                </>
                              )}
                            </div>
                            <div className="row">
                              <div className="col mt-4">
                                <label className="checkbox-holder">
                                  <input
                                    type="checkbox"
                                    name="is_information_saved"
                                    className="me-2 mt-4"
                                    checked={this.state.is_same}
                                    onChange={(e) =>
                                      this.setState({
                                        is_same: e.target.checked,
                                        shipping_name: this.state.name,
                                        shipping_address: this.state.address,
                                        shipping_email: this.state.email,
                                        shipping_phone: this.state.phone,
                                      })
                                    }
                                  />
                                  Save this information for shipping
                                </label>
                              </div>
                              <div className="col">
                                <label>Shipping User Name</label>
                                <input
                                  type="text"
                                  value={
                                    this.state.is_same
                                      ? this.state.name
                                      : this.state.shipping_name
                                  }
                                  name="shipping_name"
                                  className="form-control mb-3 "
                                  placeholder="Type value"
                                  onChange={this.onChange}
                                  readOnly={this.state.is_same}
                                />
                              </div>
                              <div className="col">
                                <label>Shipping User Address</label>
                                <input
                                  type="text"
                                  name="shipping_address"
                                  value={
                                    this.state.is_same
                                      ? this.state.address
                                      : this.state.shipping_address
                                  }
                                  className="form-control mb-3 "
                                  placeholder="Type value"
                                  onChange={this.onChange}
                                  readOnly={this.state.is_same}
                                />
                              </div>
                              <div className="col">
                                <label>Shipping User Email</label>
                                <input
                                  type="email"
                                  name="shipping_email"
                                  value={
                                    this.state.is_same
                                      ? this.state.email
                                      : this.state.shipping_email
                                  }
                                  readOnly={this.state.is_same}
                                  className="form-control mb-3 "
                                  placeholder="Type value"
                                  onChange={this.onChange}
                                />
                              </div>
                              <div className="col">
                                <label>Shipping User Phone</label>
                                <input
                                  type="number"
                                  name="shipping_phone"
                                  value={
                                    this.state.is_same
                                      ? this.state.phone
                                      : this.state.shipping_phone
                                  }
                                  className="form-control mb-3 "
                                  placeholder="Type value"
                                  onChange={this.onChange}
                                  readOnly={this.state.is_same}
                                />
                              </div>
                            </div>
                            <br />
                            <input
                              disabled={this.state.disabled}
                              type="submit"
                              value="Submit"
                              className="btn btn-primary"
                            />
                            &nbsp;&nbsp;&nbsp;&nbsp;
                            <input
                              onClick={this.onCancel}
                              type="button"
                              value="Back"
                              className="btn btn-primary"
                            />
                          </form>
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

export default AddSaleProcut;
