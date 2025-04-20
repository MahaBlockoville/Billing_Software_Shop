import React, { Component } from "react";
import "../../../assets/search-emp/empCard.css";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import axios from "axios";
import toast from "toasted-notes";
import "toasted-notes/src/styles.css";
import * as XLSX from 'xlsx';

export default class SaleCard extends Component {
  constructor() {
    super();
    this.state = {
      type: this.props !== undefined && this.props.type ? this.props.type : "",
      isReport: false,
    };
    this.exportTableRef = React.createRef();
  }

  componentDidMount = async () => {
    const token = localStorage.getItem("auth-token");
    const tokenRes = await axios.post(process.env.REACT_APP_API_URL +"/api/admin/tokenIsValid", null, {
      headers: { "x-auth-token": token },
    });
    if (tokenRes.data) {
      //logged in
      const adminRes = await axios.get(process.env.REACT_APP_API_URL +"/api/admin", {
        headers: { "x-auth-token": token },
      });
      console.log("admin profile: ", adminRes.data.user);
      this.setState({
        admin: adminRes.data.user,
      });
    }
  }
  
  onGetDate = (date) => {
    const d = new Date(date);
    let returnDate = d.toLocaleDateString("en-GB");
    return returnDate;
  };

  onClickDelete = async (e, sale_id) => {
    e.preventDefault();
    try {
      await axios.delete(process.env.REACT_APP_API_URL +"/api/admin/deleteSale/"+ sale_id);
      toast.notify("Deleted sale", {
        position: "top-right",
      });
      window.location.reload();
    } catch (err) {
      console.log("Error", e);
    }
  };

  onClickReturn = async (e, inward_id, type) => {
    e.preventDefault();
    try {
      await axios.get(process.env.REACT_APP_API_URL +"/api/admin/returnSale/"+ inward_id+ '/' + type);
      toast.notify("Changed to return status", {
        position: "top-right",
      });
      window.location.reload();
    } catch (err) {
      console.log("Error", e);
    }
  };

  handleDownload = () => {
    // Parse JSON data
    const data = this.props.salesList.map((item) => ({
      name: item.name,
      phone: item.phone,
      brand: item.product_list[0]?.selectionOption?.label || '',
      payment_type: item.payment_type,
      selling_value: item.product_list[0]?.discount ? item.product_list[0]?.selling_value - item.product_list[0]?.discount : item.product_list[0]?.selling_value,
      dos: this.onGetDate(item.dos),
      remark: item.payment_type === 'Other' ? 'Cash-' + item.finance_name + ' Card-' + item.order_no + ' Gpay/QR-' + item.tenure
      : ''
    }));
  
    console.log('Parsed Data:', data);
  
    // Prepare Excel workbook and initial sheet data
    const workbook = XLSX.utils.book_new();
    let rows = [];
    let rowCount = 0;
    let sheetIndex = 1;
  
    // Add headers as the first row
    const headers = [
      'Name',
      'Phone',
      'Brand Details',
      'Payment Type',
      'Selling Value',
      'Date',
      'Remark'
    ];
    rows.push(headers);
  
    const addNewSheet = () => {
      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(workbook, worksheet, `Sheet${sheetIndex}`);
      rows = [headers]; // Reset rows and include headers for new sheet
      rowCount = 0;
      sheetIndex += 1;
    };
  
    // Populate rows with data
    data.forEach((item) => {
      const row = [
        item.name,
        item.phone,
        item.brand,
        item.payment_type,
        item.selling_value,
        item.dos,
        item.remark
      ];
  
      rows.push(row);
      rowCount += 1;
  
      // If row count exceeds 35, create a new sheet
      if (rowCount >= 35) {
        addNewSheet();
      }
    });
  
    // Add the final sheet if there are remaining rows
    if (rows.length > 1) {
      addNewSheet();
    }
    const currentdate = "sales " + this.props.type  + ' '+ new Date().toISOString().split('T')[0] +'.xlsx';

    // Download Excel file
    XLSX.writeFile(workbook, currentdate);
  };

  handleSaleReportDownload = () => {
    // Parse JSON data
    const data = this.props.salesList.map((item) => ({
      name: item.name,
      phone: item.phone,
      brand: item.product_list[0]?.selectionOption?.label || '',
      payment_type: item.payment_type,
      discount: item.product_list[0]?.discount,
      purchase_value: item.product_list[0]?.purchase_value,
      selling_value: item.product_list[0]?.discount ? item.product_list[0]?.selling_value - item.product_list[0]?.discount : item.product_list[0]?.selling_value,
      dos: this.onGetDate(item.dos),
      remark: item.payment_type === 'Other' ? 'Cash-' + item.finance_name + ' Card-' + item.order_no + ' Gpay/QR-' + item.tenure
      : ''
    }));
  
    console.log('Parsed Data:', data);
  
    // Prepare Excel workbook and initial sheet data
    const workbook = XLSX.utils.book_new();
    let rows = [];
    let rowCount = 0;
    let sheetIndex = 1;
  
    // Add headers as the first row
    const headers = [
      'Name',
      'Phone',
      'Brand Details',
      'Payment Type',
      'Discount',
      'Purchase Value',
      'Selling Value',
      'Profit',
      'Date',
      'Remark'
    ];
    rows.push(headers);
  
    const addNewSheet = () => {
      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(workbook, worksheet, `Sheet${sheetIndex}`);
      rows = [headers]; // Reset rows and include headers for new sheet
      rowCount = 0;
      sheetIndex += 1;
    };
  
    // Populate rows with data
    data.forEach((item) => {
      const row = [
        item.name,
        item.phone,
        item.brand,
        item.payment_type,
        item.discount,
        item.purchase_value,
        item.selling_value,
        ((item.selling_value - item.discount) - item.purchase_value),
        item.dos,
        item.remark
      ];
  
      rows.push(row);
      rowCount += 1;
  
      // If row count exceeds 35, create a new sheet
      if (rowCount >= 35) {
        addNewSheet();
      }
    });
  
    // Add the final sheet if there are remaining rows
    if (rows.length > 1) {
      addNewSheet();
    }
    const currentdate = "sales " + this.props.type  + ' '+ new Date().toISOString().split('T')[0] +'.xlsx';

    // Download Excel file
    XLSX.writeFile(workbook, currentdate);
  };
  
  
  productDetails = async (data) => {
    console.log("Product Details", data.product_list[0].selectionOption.label);
   return data.product_list[0].selectionOption.label
  }

  render() {
    const { salesList } = this.props;
    return (        
        <div className="table table-striped sortable">
          <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.15.5/xlsx.full.min.js"></script>
        <button className="btn btn-primary me-3" onClick={this.handleSaleReportDownload}>
          Download Sale Report</button>
        <button className={"btn btn-primary"} onClick={this.handleDownload}>Download Report</button>
         <table className="inputTable searchable sortable" id="table-to-xlsx" ref={this.exportTableRef}>
           <tr>
            <th>Name</th>
            <th>Phone</th>
             <th>Brand Details </th>
             <th>Payment Type</th>
             <th>Discount</th>
             <th>Selling Value</th>
             <th>Date</th>
            <th>
            </th>
            <th></th>
            <th></th>
            <th></th>
            <th></th>
           </tr>
        {salesList.map((data, index) => (
          <tr>
               <td>{data.name}</td>
               <td>{data.phone}</td>
               {
                data.is_product !== true &&
                <td>{data.product_list[0]?.selectionOption?.label}</td>
               }
               {
                data.is_product === true &&
                <td>{data.procut_list[0]?.selectionOption?.label}</td>
               }
               <td>{data.payment_type}</td>
               {
                data.is_product !== true &&
               <td>{data.product_list[0].discount}</td>
              }
              {
                data.is_product === true &&
                <td>{data.procut_list[0]?.discount}</td>
               }
               {
                data.is_product !== true &&
               <td>{data.product_list[0]?.selling_value}</td>
              }
              {
                data.is_product === true &&
                <td>{data.procut_list[0]?.selling_value}</td>
               }
               <td>{this.onGetDate(data.dos)}</td>
               {
                data.is_product !== true &&
               <td>
                 <Link
                    to={`/viewSalesHistory/${data._id}`}
                    style={{
                      textDecoration: "none",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <i className="fa fa-eye"></i>
                  </Link>
               </td>
              }
               {
                data.is_product !== true &&            
                <td>
                <Link
                   to={`/editSales/${data._id}`}
                   style={{
                     textDecoration: "none",
                     display: "flex",
                     justifyContent: "center",
                   }}
                 >
                   <i className="fa fa-edit"></i>
                 </Link>
              </td>
               }
               <td>
               {
                this.state.admin && this.state.admin.role === "admin" &&
               <Link
                    onClick={(e) => {
                      this.onClickDelete(e, data._id)
                    }}
                    to='viewProduct'
                    style={{
                      textDecoration: "none",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <i className="fa fa-trash"></i>
                  </Link>
                }
               </td>
               {
                   (data.type === 'wgst' || 
                   data.type === 'wogst') && 
                   <td>
                   <Link
                        onClick={(e) => {
                          this.onClickReturn(e, data._id, data.type)
                        }}
                        to='viewProduct'
                        style={{
                          textDecoration: "none",
                          display: "flex",
                          justifyContent: "center",
                        }}
                      >
                        <i className="fa fa-undo"></i>
                      </Link>
                   </td>
               }               
               <td>
               <Link
                  to={`/salesBill/${data._id}`}

                      style={{
                        textDecoration: "none",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <i className="fa fa-money"></i>
                    </Link>
               </td>
            </tr>
           ))}
         </table>
         </div>
    );
  }
}
