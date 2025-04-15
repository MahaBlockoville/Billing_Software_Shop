import React, { Component } from "react";
import { Bar } from "react-chartjs-2";
import api from "../../../../api";

export default class BarChart extends Component {
  constructor() {
    super();

    this.state = {
      saleList: [],
      labels: [],
      datasets: [
        {
          label: "sale count",
          backgroundColor: "#b3d1ff",
          borderColor: "#0066ff",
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
    let teamDict = {};
  
    this.state.saleList.forEach((sale) => {
      sale.product_list.forEach((product) => {
        const branch = product.branch;
        if (branch) {
          if (!teamDict[branch]) {
            teamDict[branch] = 1;
          } else {
            teamDict[branch]++;
          }
        }
      });
    });
  
    console.log("Team-wise sale count:", teamDict);
  
    let datasets = this.state.datasets;
    let labels = [];
    let data = [];
  
    for (const property in teamDict) {
      labels.push(property);
      data.push(teamDict[property]);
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
              text: "No. of sales per branch",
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
