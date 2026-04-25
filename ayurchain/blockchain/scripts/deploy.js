const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying AyurChain...");

  const AyurChain = await hre.ethers.getContractFactory("AyurChain");
  const contract = await AyurChain.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("Contract deployed to:", address);

  // Save address to a file
  const data = {
    contractAddress: address,
    network: "localhost",
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(__dirname, "../contract-address.json"),
    JSON.stringify(data, null, 2)
  );

  console.log("Address saved to contract-address.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});