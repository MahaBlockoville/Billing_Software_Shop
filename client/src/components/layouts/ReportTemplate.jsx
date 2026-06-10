import React, { Component } from "react";
import "../../assets/billTemplate.css";
import { ToWords } from 'to-words';
import moment from 'moment';

const toWords = new ToWords();
let body = document.querySelector('body');

body.style.setProperty('-webkit-print-color-adjust', 'exact');

class ReportTemplate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ...this.props,
      imageSrc: null, // State to hold the dynamic image source
    };
  }

  componentDidMount() {
    // Dynamically set the image source based on branchAdminId
    const { branchAdminId } = this.props;
    console.log("Branch Admin ID:", branchAdminId); // Debugging log
    if (branchAdminId) {
      try {
        const imagePath = require(`../../assets/images/${branchAdminId}.jpeg`);
        this.setState({ imageSrc: imagePath });
      } catch (error) {
        console.error("Image not found for branchAdminId:", branchAdminId);
      }
    }
  }

  render() {
    const { imageSrc } = this.state;

    return (
      <div className="bill-template">
       <table className="table" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td className="header-cell" id="header-cell" colspan="4" rowspan="4" style={{backgroundImage: imageSrc ? `url('${imageSrc}')` : 'none', backgroundRepeat: "no-repeat", border: '3px solid black', backgroundPosition: 'right', backgroundSize: '200px', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div className="header_cell_shop_details">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '25px', fontWeight: 'bold'}}>{this.props.branchName}</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>{this.props.branchAddress}</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>Ph: {this.props.branchPhone} </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>GSTIN: {this.props.branchGst} </div>
      </div>
    </td>
    <td colspan="2" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold'}}>
        <div>Invoice:</div>
        <span id="invoice_number">{this.props.invoice_id}</span>
      </div>
  </td>
    <td colspan="2" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold'}}>
        <div>Date:</div>
        <span id="Date">
          {
          moment(this.props.dos).format(
            'DD MMM YYYY'
          )
          }
        </span>
      </div>
    </td>
  </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td colspan="3" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold'}}>
        <div>Order No:</div>
        <span id="Order No">{(this.props.payment_type === "EMI" && this.props.order_no ) ? this.props.order_no : ''}</span>
      </div>
    </td>
  </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td colspan="3" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold'}}>
        <div>Payment Mode:</div>
        <span id="Payment Mode">{ this.props.payment_type }</span>
      </div>
    </td>
    </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
  </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td className="header-cell" id="header-cell" colspan="2" rowspan="2"style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      <div className="header_cell_shop_details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bolder'}}>
         <div>Buyer Details:</div>
        <div id="Buyer Details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>
          <div>{this.props.name} </div>
          <div> {this.props.address} </div>
          <div>Ph: {this.props.phone}</div> 
          <div>GSTIN: {this.props?.gst_number}</div> 
          </div>
      </div>
    </td>
    <td className="header-cell" id="header-cell2" colspan="5" rowspan="2" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
        <div className="header_cell_shop_details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bolder'}}>
         <div>Shipping Details:</div>
         <div id="Shipping Details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>
          <div >{this.props.shipping_name ? this.props.shipping_name : ''} </div>
          <div>{this.props.shipping_address ? this.props.shipping_address : ''} </div>
          <div> {this.props.shipping_phone ? this.props.shipping_phone : ''}</div>
          </div>
        </div>
    </td>
    </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
  </tr>
  <tr style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold',border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>NO</td>
    <td className="item_cell" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>ITEM</td>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>HSN</td>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>QTY</td>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>RATE</td>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>GST%</td>
    <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>AMOUNT</td>
  </tr>
  {
    this.props.is_product !== true && this.props.product_list && this.props.product_list.map((data, index) => {
      return  <> 
      <tr className="bold" key={index} style={
        {
        //backgroundImage: `url(${local})`, 
        backgroundRepeat: "no-repeat", 
        backgroundPosition: 'center', 
        //border: '3px solid black',
        WebkitPrintColorAdjust: 'exact', 
        printColorAdjust: 'exact',
        //filter: 'opacity(30%)',
        //fontWeight: 'bold',
        fontSize: '18px',
        height: '100px',
        backgroundSize: '400px'}
        }>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}> {index+1} </td>
        <td className="item_cell" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
          <div>
          {
          data.selectionOption && data.selectionOption.label   
          }
          {
            data.gst_number ? ' -  GST NUMBER: '  + data.gst_number : ""
          }
          </div>
          <br/>
          <div>
              CGST {data.gst_percentage / 2} %
          </div>
          <br/>
          <div>
          SGST {data.gst_percentage / 2} %
          </div>
          <br/>
          <div>
            Discount
          </div>
        </td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}></td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>1</td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
          {
            parseFloat(data.selling_value - (data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100)))).toFixed(2)
          }
        </td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>{data.gst_percentage}</td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
          <div>
          {
            parseFloat(data.selling_value - (data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100)))).toFixed(2)
          }
          </div>
          <br/>
          <div>
          {
            parseFloat((data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100))) / 2).toFixed(2)
          }
          </div>
          <br/>
          <div>
          {
            parseFloat((data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100))) / 2).toFixed(2)
          }
          </div>
          <br/>
          <div>
          {
            parseFloat((data.discount)).toFixed(2)
          }
          </div>
        </td>
      </tr>
    </>
    })
  }

{
    this.props.is_product === true  && this.props.procut_list && this.props.procut_list.map((data, index) => {
      return  <> 
      <tr className="bold" style={
        {
        //backgroundImage: `url(${local})`, 
        backgroundRepeat: "no-repeat", 
        backgroundPosition: 'center', 
        //border: '3px solid black',
        WebkitPrintColorAdjust: 'exact', 
        printColorAdjust: 'exact',
        //filter: 'opacity(30%)',
        //fontWeight: 'bold',
        fontSize: '18px',
        height: '100px',
        backgroundSize: '400px'}
        }>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}> {index+1} </td>
        <td className="item_cell" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
          <div>
          {
          data.selectionOption && data.selectionOption.label   
          }
          {
            data.gst_number ? ' -  GST NUMBER: '  + data.gst_number : ""
          }
          </div>
          <br/>
          <div>
              CGST {data.gst_percentage / 2} %
          </div>
          <br/>
          <div>
          SGST {data.gst_percentage / 2} %
          </div>
        </td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}></td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>1</td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>{
            parseFloat(data.selling_value - (data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100)))).toFixed(2)
          }</td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>{data.gst_percentage}</td>
        <td style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
          <div>
          {
            parseFloat(data.selling_value - (data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100)))).toFixed(2)
          }
          </div>
          <br/>
          <div>
          {
            parseFloat((data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100))) / 2).toFixed(2)
          }
          </div>
          <br/>
          <div>
          {
            parseFloat((data.selling_value - (data.selling_value / (1 + data.gst_percentage / 100))) / 2).toFixed(2)
          }
          </div>
        </td>
      </tr>
      </>
    })
  }
  <tr style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold', border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}} colspan="3">Total Amount</td>
    <td style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}></td>
    <td style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}></td>
    <td style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}></td>
    <td style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>{this.props.total + '.00'}</td>
  </tr>
  <tr style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold', border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td colspan="8" style={{ border: '3px solid black',alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}> Amount In Words: <div >
      {
        this.props.total && toWords.convert(this.props.total)
      }
      </div>
      </td>
  </tr>
</table>


  <table className="table  declarations" style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}> 
    <td colspan="8" style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold', border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>Declarations</td>
  </tr>
  <tr style={{border: '3px solid black'}}>
    <td colspan="4" rowspan="2" style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal', verticalAlign: 'middle', border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct</td>
    <td colspan="4" style={{ border: '3px solid black', alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold'}}>
      Sales Man: 
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>
      {this.props.sales_person}
      </div>
    </td>
  </tr>
  <tr style={{border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
    <td colspan="4" style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'bold', border: '3px solid black', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
      Hypothecated By : 
      <div style={{ alignItems: 'flex-start', fontSize: '17px', fontWeight: 'normal'}}>
      {this.props.payment_type  === 'EMI' ? this.props.finance_name : ''}
      </div>
    </td>
  </tr>
  </table>

  <div className="signature" style={{
        display: 'flex',
        justifyContent: 'space-around',
        marginTop: '20px',
        fontWeight: 'bold',
  }}>
<div>Received Signature: </div> 
   <div> For Buyer Signature: </div> 
  </div>
  <div className="signature2" style={{
        display: 'flex',
        justifyContent: 'space-around',
        marginTop: '75px',
        fontWeight: 'bold',
        marginLeft: '170px',
  }}>
    <div></div>
    <div>Authorized Signature:</div> 
  </div>

  <div className="footer">
    Thank you for your business. This is a computer-generated invoice.
  </div>
      </div>
    );
  }
}

export default ReportTemplate;
