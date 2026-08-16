const hre = require("hardhat");

async function main() {
  const DocumentVerify = await hre.ethers.getContractFactory("DocumentVerify");
  const contract = await DocumentVerify.deploy();

  await contract.waitForDeployment();

  console.log("Contract deployed to:", await contract.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
