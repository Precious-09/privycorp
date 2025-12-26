import { ethers } from "ethers";
import hre from "hardhat";

async function main() {
  console.log("Deploying FHE contracts...");
  
  // Deploy FHECounter contract
  // console.log("Deploying FHECounter contract...");


  const Expense = await hre.ethers.getContractFactory("PrivateSalaryAndVoting");
const expense = await Expense.deploy();
await expense.waitForDeployment();
const expenseT = await expense.getAddress();
console.log(`PrivateSalaryAndVoting contract deployed to: ${expenseT}`);
  

  console.log(`PrivateFinanceManagement contract deployed to: ${expenseT}`);
}

// Export the main function for hardhat-deploy
export default main;