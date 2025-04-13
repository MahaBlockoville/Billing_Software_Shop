import axios from "axios";
import React, { Component } from "react";
import { Bar } from "react-chartjs-2";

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
    axios.get(process.env.REACT_APP_API_URL +"/api/admin/getSalesList").then((saleList) => {
      this.setState({ saleList: saleList.data }, () => {
        this.onPopulateBarChart();
      });
    });

  };

  onPopulateBarChart = () => {
    let categoryDict = {};
  
    this.state.saleList.forEach((sale) => {
      sale.product_list.forEach((product) => {
        const category = product.category || "Unknown";
  
        if (!categoryDict[category]) {
          categoryDict[category] = 1;
        } else {
          categoryDict[category]++;
        }
      });
    });
  
    console.log("Category-wise sale count:", categoryDict);
  
    const updatedDatasets = [...this.state.datasets];
    updatedDatasets[0].data = Object.values(categoryDict);
    const updatedLabels = Object.keys(categoryDict);
  
    this.setState({
      datasets: updatedDatasets,
      labels: updatedLabels,
    });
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