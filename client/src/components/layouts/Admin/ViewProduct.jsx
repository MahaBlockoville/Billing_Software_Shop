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
import { createHashHistory } from "history";
import SearchProduct from "./SearchProduct";
import ReactHTMLTableToExcel from "react-html-table-to-excel-3";
import api from "../../../api";
export const history = createHashHistory();

//import "../../../assets/add-product/addProduct.css";

export default class ViewProduct extends Component {
  constructor() {
    super();

    this.state = {
      productList: [],
      groupProductList: [],
      loading: true,
      currentPage: 1,
      totalPages: 1,
      limit: 10,
    };
    this.exportTableRef = React.createRef();
  }

  componentDidMount = () => {
    this.fetchProducts(this.state.currentPage);
  };

  fetchProducts = async (page) => {
    this.setState({ loading: true });
    const { limit } = this.state;
    const response = await api.get(
      `${process.env.REACT_APP_API_URL}/api/product/getProductListWithPagination?page=${page}&limit=${limit}`
    );
    const data = response.data;
    console.log("with pagination product list", data.data);
    const product_response = await api.get(
      `${process.env.REACT_APP_API_URL}/api/product/getProductList`
    );
    const product_data = product_response.data;
    console.log("with out product list", product_data);
    const groupedData = this.groupByCategory(product_data);
    const result = Object.values(groupedData);

    this.setState({
      productList: data.data,
      groupProductList: result,
      loading: false,
      currentPage: data.currentPage,
      totalPages: data.totalPages,
    });
  };

  groupByCategory = (data) => {
    return data.reduce((acc, item) => {
      const categoryName = item?.category?.name;
      if (!acc[categoryName]) {
        acc[categoryName] = {
          category: categoryName,
          count: 0,
          items: [],
        };
      }
      acc[categoryName].items.push(item);
      acc[categoryName].count += 1;
      return acc;
    }, {});
  };

  // to filter data according to search criteria
  onFilter = (productList) => {
    this.setState({ productList });
  };

  onClickAdd = (e) => {
    e.preventDefault();
    history.push("/addProduct");
  };

  onClickDelete = async (e, product_id) => {
    e.preventDefault();
    try {
      const deletedProduct = await axios.delete(
        process.env.REACT_APP_API_URL +
          "/api/product/deleteProduct/" +
          product_id
      );
      toast.notify("Deleted new product", {
        position: "top-right",
      });
      const productList = await api.get(
        `${process.env.REACT_APP_API_URL}/api/product/getProductListWithPagination?page=${this.state.currentPage}&limit=${this.state.limit}`
      );

      this.setState({ productList: productList.data });
      console.log("deleted product successfully: ", deletedProduct.data);
      this.props.history.push(`/viewProduct`);
    } catch (err) {
      console.log("Error", e);
    }
  };

  handlePageChange = (newPage) => {
    console.log('newpage', newPage);
    console.log('newpage totalPages', this.state.totalPages);

    if (newPage > 0 && newPage <= this.state.totalPages) {
      this.setState({ currentPage: newPage }, () => {
        this.fetchProducts(newPage);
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
    return (
      <Consumer>
        {(value) => {
          const token = localStorage.getItem("auth-token");
          const currentdate =
            "product " + new Date().toISOString().split("T")[0] + ".xlsx";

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
                        <SearchProduct onFilter={this.onFilter} />
                      </div>
                      <hr />
                      <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.15.5/xlsx.full.min.js"></script>
                      <ReactHTMLTableToExcel
                        id="test-table-xlsx-button"
                        className="btn btn-primary pull-right"
                        table="table-to-xlsx"
                        filetype="xlsx"
                        buttonText="Download XLSX"
                        filename={currentdate}
                        sheet="stock"
                        currentTableRef={this.exportTableRef.current}
                      />
                      &nbsp;&nbsp;&nbsp;&nbsp;
                      <ReactHTMLTableToExcel
                        id="test-table-xlsx-button"
                        className="btn btn-primary pull-right"
                        table="table-to-xlsx"
                        filetype="xls"
                        buttonText="Download XLS"
                        filename={currentdate}
                        sheet="stock"
                        currentTableRef={this.exportTableRef.current}
                      />
                      {/* branch list */}
                      {this.state.loading ? (
                        <h1 className="text-center">Loading...</h1>
                      ) : this.state.productList.length ? (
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
                                  <th>Name</th>
                                  <th>Model</th>
                                  <th>Color</th>
                                  <th>Variant</th>
                                  <th>Category</th>
                                  <th>Supplier</th>
                                  <th>HSN</th>
                                  <th>GST</th>
                                  <th></th>
                                  <th></th>
                                </thead>
                                {this.state.productList.map((data, index) => (
                                  <tbody>
                                    <td>{data.name}</td>
                                    <td>{data.model}</td>
                                    <td>{data.color}</td>
                                    <td>{data.variant}</td>
                                    <td>
                                      {data.category ? data.category.name : ""}
                                    </td>
                                    <td>
                                      {data.supplier
                                        ? data.supplier.company_name +
                                          "|" +
                                          data.supplier.contact_person
                                        : ""}
                                    </td>
                                    <td>{data.hsn ? data.hsn : ''}</td>
                                    <td>{data.gst_percentage ? data.gst_percentage : ''}</td>
                                    <td>
                                      <Link
                                        to={`/editProduct/${data._id}`}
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
                                          this.onClickDelete(e, data._id);
                                        }}
                                        to="viewProduct"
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
                              <table
                                className="inputTable searchable sortable"
                                style={{ display: "none" }}
                                id="table-to-xlsx"
                                ref={this.exportTableRef}
                              >
                                <thead>
                                  <tr>
                                    <th>Category</th>{" "}
                                    {/* Add a header for Category */}
                                    <th>Model</th>
                                    <th>Selling Value</th>
                                    <th>Purchase Value</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {this.state.groupProductList.map(
                                    (categoryData, categoryIndex) =>
                                      categoryData.items.map(
                                        (itemData, itemIndex) => (
                                          <tr key={itemData._id}>
                                            {itemIndex === 0 && ( // Render category name only once per category
                                              <td
                                                rowSpan={
                                                  categoryData.items.length
                                                }
                                              >
                                                {categoryData.category}
                                              </td>
                                            )}
                                            <td>
                                              {itemData.name} {itemData.model} (
                                              {itemData.variant})
                                            </td>
                                            <td>{itemData.selling_value}</td>
                                            <td>{itemData.purchase_value}</td>
                                          </tr>
                                        )
                                      )
                                  )}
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
                          <h1 className="mt-4">No Product found...</h1>
                        </div>
                      )}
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
