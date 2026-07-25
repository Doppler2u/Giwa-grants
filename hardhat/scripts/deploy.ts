import hre from "hardhat";

async function main() {
  const VERIFIER_ADDRESS = "0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9";
  const ATTESTER_ID = "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034";

  console.log("Deploying GiwaGrants...");

  const GiwaGrantsFactory = await hre.ethers.getContractFactory("GiwaGrants");
  const giwaGrants = await GiwaGrantsFactory.deploy(VERIFIER_ADDRESS, ATTESTER_ID);
  await giwaGrants.waitForDeployment();

  const address = await giwaGrants.getAddress();
  console.log(`GiwaGrants deployed to: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
