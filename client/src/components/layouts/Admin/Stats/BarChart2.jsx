import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import api from "../../../../api";

export default class BarChart2 extends Component {
  constructor() {
    super();

    this.state = {
      // for chart
      smartPhoneCount: 0,
      featurePhoneCount: 0,
      accessoryCount: 0,
      saleList: [],

      labels: [],
      datasets: [
        {
          label: "Request count",
          backgroundColor: "#ffe0b3",
          borderColor: "orange",
          borderWidth: 2,
          data: [],
        },
      ],
    };
  }

  componentDidMount = async () => {
    api.get(process.env.REACT_APP_API_URL +"/api/sale/getSalesList").then((saleList) => {
      this.setState({ saleList: saleList.data }, () => {
        this.onPopulateBarChart();
      });
    });

  };

  onPopulateBarChart = () => {
    let productDict = {};
  
    this.state.saleList.forEach((sale) => {
      sale.product_list.forEach((product) => {
        const productLabel = product.selectionOption?.label.split('-')[4] || "Unknown Product";
  
        if (!productDict[productLabel]) {
          productDict[productLabel] = 1;
        } else {
          productDict[productLabel]++;
        }
      });
    });
  
    console.log("Product-wise sale count:", productDict);
  
    let datasets = this.state.datasets;
    let labels = [];
    let data = [];
  
    for (const property in productDict) {
      labels.push(property);
      data.push(productDict[property]);
    }
  
    datasets[0].data = data;
  
    this.setState({ datasets, labels });
  };  

  render() {
    return (
      <div
        className="chartContainer"
        style={{ height: "250px", padding: "10px" }}
      >
        <Bar
          data={this.state}
          options={{
            scales: {
              yAxes: [
                {
                  ticks: {
                    beginAtZero: true,
                  },
                },
              ],
            },
            title: {
              display: true,
              text: "No. of sales per product",
              fontSize: 20,
              position: "bottom",
            },
            maintainAspectRatio: false,
          }}
        />
      </div>
    );
  }
}
