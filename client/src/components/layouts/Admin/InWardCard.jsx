/* eslint-disable jsx-a11y/anchor-is-valid */
import React from "react";
import "../../../assets/search-emp/empCard.css";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import toast from "toasted-notes";
import "toasted-notes/src/styles.css";
import axios from "axios";
import ReactHTMLTableToExcel from 'react-html-table-to-excel-3';
import Barcode from 'react-barcode';
//import { MDBDataTable, MDBBtn } from 'mdbreact';
import * as XLSX from 'xlsx';
import { withRouter } from 'react-router-dom';
import { jsPDF } from "jspdf";
import ReactDOM from 'react-dom';
import api from "../../../api";


 class InWardCard extends React.Component {
  constructor() {
    super();
    this.state = {
      countData: [],
      inwardIds: [],
      type: this.props !== undefined && this.props.type ? this.props.type : "",
    };
    this.exportTableRef = React.createRef();
    this.exportTableStockRef = React.createRef();
    this.downloadRef = React.createRef();
  }

  componentDidMount = async () => {
    const inwardCount = await api.get(process.env.REACT_APP_API_URL + "/api/inward/inwardCount/" + this.props.type);
    console.log(inwardCount.data, 'inwardCount');
    this.setState({
      countData: inwardCount.data
    })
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

  onClickTransfer = async (e, inward_id) => {
    e.preventDefault();
    this.props.history.push("/addStockTransfer/" + inward_id);
  }

  onClickDelete = async (e, inward_id) => {
    e.preventDefault();
    try {
      await axios.delete(process.env.REACT_APP_API_URL +"/api/admin/deleteStock/"+ inward_id);
      toast.notify("Deleted new product", {
        position: "top-right",
      });
      window.location.reload();
      this.props.parentCallbacks({
        status: "deleted"
      })
    } catch (err) {
      console.log("Error", e);
    }
  };

  onClickReturn = async (e, inward_id, type) => {
    e.preventDefault();
    try {
      await axios.get(process.env.REACT_APP_API_URL +"/api/inward/returnStock/"+ inward_id+ '/' + type);
      toast.notify("Changed to return status", {
        position: "top-right",
      });
      window.location.reload();
    } catch (err) {
      console.log("Error", e);
    }
  };

  onClickExcel = async (e) => {
    e.preventDefault();
    console.log("clickExcel", e.target);
  };

  downloadQR = (e, imei_number) => {
    e.preventDefault();
    const canvas = this.downloadRef.current?.children[0];
    if(canvas) {
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = "Bar_Code_" + imei_number + '_' +  new Date().toISOString().split('T')[0] + '.png';
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    }
  };

  getDateDifferenceInDays(startDate, endDate) {
    const oneDay = 24 * 60 * 60 * 1000; 
    const start = new Date(startDate);
    const end = new Date(endDate);
    const differenceMs = Math.abs(end - start);
    return Math.round(differenceMs / oneDay);
  }

  getDateDifferenceToToday(dateOfInterest) {
    const today = new Date();
    const doi = new Date(dateOfInterest);
    const daysDifference = this.getDateDifferenceInDays(doi, today);
    return daysDifference;
  }
  
  handleDownload = () => {
    // Parse JSON data
    
    const data = this.state.countData.map(item => ({
      name: item.name,
      model: item.model,
      count: item.count,
      imei_number_list: item.imei_number_list,
    }));
    console.log('countData', data)
    if(data.length > 0) {
    let result = [];
    data.forEach(item => {
      let header = `${item.name} ${item.model} / count - ${item.count}`;
      result.push(header);
      for (let i = 0; i < item.count; i++) {
          result.push(item.imei_number_list[i]);
      }
    });  
    console.log('countData result', result)
    // Prepare Excel workbook and initial sheet data
    const workbook = XLSX.utils.book_new();
    let rows = [];
    let column = 0;
    let rowCount = 0;
    let sheetIndex = 1;
    const addNewSheet = () => {
      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(workbook, worksheet, `Sheet${sheetIndex}`);
      rows = [];
      column = 0;
      rowCount = 0;
      sheetIndex += 1;
    };
    result.forEach((item, index) => {
      let row = item;
      if (rowCount >= 35) {
        column += 1;
        rowCount = 0;
      }
      if (column >= 4) {
        addNewSheet();
      }
      if (!rows[rowCount]) rows[rowCount] = [];
      rows[rowCount][column] = row;
      rowCount += 1;
    });
    // Add the final sheet if there are remaining rows
    if (rows.length > 0) {
      addNewSheet();
    }
    // Download Excel file
    XLSX.writeFile(workbook, 'data.xlsx');
    }else {
      alert('Not enouch data');
    }
  };

  handleCheckboxChange = (e, id) => {
    if (e.target.checked) {
      this.setState((prevState) => ({
        inwardIds: [...prevState.inwardIds, id]
      }));
    } else {
      this.setState((prevState) => ({
        inwardIds: prevState.inwardIds.filter((inwardId) => inwardId !== id)
      }));
    }
  };

  handleDelete = async () => {
    try {
    const response = await axios.delete(process.env.REACT_APP_API_URL + '/api/inward/bulk_inwards_delete', { data: { ids: this.state.inwardIds } });
    console.log(response.data.message); // Optional: handle the response as needed
    toast.notify(response.data.message, {
      position: "top-right",
    });
    window.location.reload();
    } catch (error) {
      console.error('Error updating inwards', error);
    }
  }

  navigateToAddStockTransfer = () => {
    const { inwardIds } = this.state;
    const idsParam = inwardIds.join(',');
    this.props.history.push(`/addStockTransfer/${idsParam}`);
  };

  handleGenerateBarcodes = () => {
    const selectedItems = this.props.inwardList.filter((item) =>
      this.state.inwardIds.includes(item._id)
    );
  
    const canvasPromises = selectedItems.map((item) =>
      this.generateBarcodeCanvas(item.imei_number)
    );
  
    Promise.all(canvasPromises).then((canvasList) => {
      this.downloadBarcodesAsPDF(canvasList);
    });
  };
  
  generateBarcodeCanvas = (value) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const barcodeComponent = (
        <Barcode
          value={"Visaka Mobiles -" + value}
          renderer="canvas"
          textMargin={0}
          width={1} // Adjust width per unit
          height={24} // Adjust height to match 25mm
          displayValue={true} // Enable barcode value display
          fontSize={16} // Set a smaller font size for barcode value
          margin={14} // Adjust margin if needed
          onRender={() => resolve(canvas)}
        />
      );
  
      // Temporarily render the barcode to the DOM
      const wrapper = document.createElement('div');
      wrapper.style.display = 'none';
      document.body.appendChild(wrapper);
      ReactDOM.render(barcodeComponent, wrapper, () => {
        const barcodeCanvas = wrapper.querySelector('canvas');
        resolve(barcodeCanvas);
        document.body.removeChild(wrapper); // Clean up
      });
    });
  };  
  
  downloadBarcodesAsPDF = (canvasList) => {
    const pdf = new jsPDF({
      unit: 'mm', // Use millimeters for precise positioning
      format: [105, 160], // Custom page size: 105mm x 160mm
    });
    const barcodeWidth = 50; // Width of each barcode
    const barcodeHeight = 25; // Height of each barcode
    const margin = 0.4; // Margin from edges
    const textOffset = 0.2; // Reduced space between text and barcode
    // Adjust the starting Y position to reduce the top margin
    let y = margin; // Decrease this value to reduce the top margin further
    const xLeft = margin; // X-position of the left barcode in a row
    const xRight = xLeft + barcodeWidth + 4; // X-position of the right barcode in a row
    const rowHeight = barcodeHeight + textOffset + 2; // Height of each row (barcode + text + gap)
    pdf.setFontSize(4); // Font size for "Visaka Mobiles" and IMEI numbers
    canvasList.forEach((canvas, index) => {
      const imgData = canvas.toDataURL('image/png');
      // Add barcodes to the current row
      if (index % 2 === 0) {
        // Left barcode in the row
        //pdf.text('Visaka Mobiles', xLeft + barcodeWidth / 2, y - 0.05, { align: 'center' }); // Title above barcode (slightly moved up)
        pdf.addImage(imgData, 'PNG', xLeft, y + textOffset, barcodeWidth, barcodeHeight); // Barcode
      } else {
        // Right barcode in the row
        //pdf.text('Visaka Mobiles', xRight + barcodeWidth / 2, y - 0.05, { align: 'center' }); // Title above barcode (slightly moved up)
        pdf.addImage(imgData, 'PNG', xRight, y + textOffset, barcodeWidth, barcodeHeight); // Barcode
        y += rowHeight;
      }
      // After every 12 barcodes, create a new page
      if ((index + 1) % 12 === 0 && index + 1 < canvasList.length) {
        pdf.addPage();
        y = margin; // Reset Y-coordinate for the new page, keeping the reduced margin
      }
    });
    pdf.save('barcodes_with_titles.pdf');
  };
  
  render() {
    const { inwardList } = this.props;
    const currentdate = "stock " + this.props.type  + ' ' +  new Date().toISOString().split('T')[0];

    return (
        <div className="table table-striped sortable">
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
        &nbsp;&nbsp;&nbsp;&nbsp;
        <button className={"btn btn-primary"} onClick={this.handleDownload}>Download Stock Report</button>
        &nbsp;&nbsp;&nbsp;&nbsp;
        <button className={"btn btn-primary"} onClick={this.navigateToAddStockTransfer} disabled={this.state.inwardIds.length === 0}>Multiple Stock Transfer</button>
        &nbsp;&nbsp;&nbsp;&nbsp;
        <button className={"btn btn-primary"} onClick={this.handleDelete} disabled={this.state.inwardIds.length === 0}>Multiple Delete</button>
        &nbsp;&nbsp;&nbsp;&nbsp;
        <button className={"btn btn-primary"} onClick={this.handleGenerateBarcodes} disabled={this.state.inwardIds.length === 0}>
          Download Selected Barcodes
        </button>

        {
            inwardList.length > 0 &&
            <table className="inputTable searchable sortable" style={{display: 'none'}} id="table-to-xlsx" ref={this.exportTableRef}>
            <tr>
            <th> Brand Name </th>
            <th> Brand Model </th>
            <th> Brand Variant </th>
            <th> Brand Color </th>
            <th>IMEI Number</th>
              <th>GST Percentage</th>
              <th>Purchase Value </th>
              <th> Selling Value</th>
              <th>Reference Invoice Number</th>
              <th>Date</th>
            </tr>
         {inwardList.map((data, index) => (
           <tr>
                <td>{data.product.name} </td>
                <td> {data.product.model} </td>
                <td> {data.product.variant} </td>
                <td> {data.product.color}</td>
                <td>{data.imei_number}</td>
                <td>{data.gst_percentage}</td>
                <td>{data.purchase_value}</td>
                <td>{data.selling_value}</td>
                <td>{data.reference_invoice_number ? data.reference_invoice_number : ''}</td>
                <td>{this.onGetDate(data.doi)}</td>
             </tr>
            ))}
            </table>
          }

          {
            inwardList.length > 0 &&
            <table className="inputTable searchable sortable">
            <tr>
            <th></th>
            <th>Brand Details </th>
            <th>IMEI Number</th>
              <th>GST Percentage</th>
              <th>Purchase Value / Selling Value</th>
              <th>Reference Invoice Number</th>
              <th>Date</th>
             <th>
             </th>
             <th></th>
             <th></th>
             <th></th>
            </tr>
         {inwardList.map((data, index) => (
           <tr>
                <td>
                <input
                  type="checkbox"
                  name="is_information_saved"
                  className="me-2 mt-4"
                  checked={this.state.inwardIds.includes(data._id)}
                  onChange={(e) => this.handleCheckboxChange(e, data._id)}
                />
                </td>
                <td>{data.product.name} - {data.product.model} - {data.product.variant} - {data.product.color}</td>
                <td>{data.imei_number} <br/>
                <div style={{display: 'none'}} ref={this.downloadRef} className="HpQrcode">
                <Barcode id="barCodeEl"  value={data.imei_number}renderer={'canvas'} width={1} height={50} size={50} displayValue={true} style={{ margin: '20px' }}/>
                </div>
                <br/><a style={{color: 'red'}} onClick={(e) => {
                          this.downloadQR(e, data.imei_number)
                        }}> Download Barcode </a> 
                </td>
                <td>{data.gst_percentage}</td>
                <td>{data.purchase_value}{ " / "}{data.selling_value}</td>
                <td>{data.reference_invoice_number ? data.reference_invoice_number : ''}</td>
                <td>
                  {
                  this.onGetDate(data.doi)
                  }
                  <br />
                  <span style={{color: 'blue', fontSize: '15px'}}>
                    {
                      this.getDateDifferenceToToday(data.doi) + " days ago"
                    }
                  </span>
                </td>
                <td>
                  <Link
                     to={`/editInWard/${data._id}`}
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
                   to={`/addStockTransfer/${data._id}`}
                   style={{
                     textDecoration: "none",
                     display: "flex",
                     justifyContent: "center",
                   }}
                 >
                   <i className="fa fa-exchange"></i>
                 </Link>
                </td>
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
                   (data.type === 'firstPurchase' || 
                   data.type === 'secondPurchase') && 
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
             </tr>
            ))}
            </table>
          }

         </div>
    );
  }
}
export default withRouter(InWardCard);
